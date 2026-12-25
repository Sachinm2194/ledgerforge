import { Injectable, Logger } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsRepository } from 'src/db/repository/payments.repository';
import { Interval } from 'node_modules/@nestjs/schedule/dist/decorators/interval.decorator';

@Injectable()
export class PaymentRecoveryService {
  private readonly logger = new Logger(PaymentRecoveryService.name);

  constructor(
    private readonly paymentsRepo: PaymentsRepository,
    private readonly paymentsService: PaymentsService,
  ) {}

  @Interval(30_000)
  async recover() {
    for (const payment of await this.paymentsRepo.findStuck()) {
      try {
        await this.paymentsService.resolve(payment.id);
        this.logger.log(`Resolved payment ${payment.id}`);
      } catch (error) {
        this.logger.error(`Could not resolve ${payment.id}`, error);
      }
    }
  }
}
