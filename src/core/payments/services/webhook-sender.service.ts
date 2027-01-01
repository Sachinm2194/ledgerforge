import { Injectable, Logger, Post } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { WebhookDeliveryEntity } from 'src/db/entities/webhook-delivery.entity';
import { DataSource, LessThanOrEqual } from 'typeorm';
import { createHmac } from 'crypto';
import { PaymentEntity } from '../../../db/entities/payment.entity';
import { ShopEntity } from '../../../db/entities/shop.entity';

const MAX_ATTEMPTS = 5;

@Injectable()
export class WebhookSenderService {
  private readonly logger = new Logger(WebhookSenderService.name);
  private running = false;

  constructor(private readonly dataSource: DataSource) {}

  // payment → receiving account → shop
  private async findShop(paymentId: string) {
    const payment = await this.dataSource
      .getRepository(PaymentEntity)
      .findOneByOrFail({ id: paymentId });
    const shop = await this.dataSource.getRepository(ShopEntity).findOne({
      where: { accountId: payment.toAccountId },
      select: { id: true, webhookUrl: true, webhookSecret: true },
    });
    if (!shop) throw new Error('No shop registered for this account');
    return shop;
  }

  @Interval(5000)
  async sendPending() {
    if (this.running) return;
    this.running = true;
    try {
      const due = await this.dataSource
        .getRepository(WebhookDeliveryEntity)
        .find({
          where: {
            status: 'PENDING',
            nextAttemptAt: LessThanOrEqual(new Date()),
          },
          order: { createdAt: 'ASC' },
          take: 20,
        });
      for (const delivery of due) await this.send(delivery);
    } catch (error) {
      this.logger.error('Webhook run failed', error);
    } finally {
      this.running = false;
    }
  }
  async send(delivery: WebhookDeliveryEntity) {
    const repo = this.dataSource.getRepository(WebhookDeliveryEntity);
    const attempts = delivery.attempts + 1;
    try {
      const shop = await this.findShop(delivery.payload.paymentId as string);

      const body = JSON.stringify(delivery.payload);
      const timestamp = Date.now().toString();
      const signature = createHmac('sha256', process.env.WEBHOOK_SECRET!)
        .update(`${timestamp}.${body}`)
        .digest('hex');

      const response = await fetch(shop.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Timestamp': timestamp,
          'X-Signature': signature,
        },
        body: body,
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`Shop replied ${response.status}`);
      await repo.update(delivery.eventId, { status: 'DELIVERED', attempts });
    } catch (error) {
      const dead = attempts >= MAX_ATTEMPTS;
      const waitMs = 5000 * 2 ** (attempts - 1);
      await repo.update(delivery.eventId, {
        status: dead ? 'DEAD' : 'PENDING',
        attempts,
        nextAttemptAt: new Date(Date.now() + waitMs),
      });
      this.logger.warn(
        `Attempt ${attempts} failed for ${delivery.eventId}: ${error}`,
      );
    }
  }
}
