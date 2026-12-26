import { Injectable, Logger } from '@nestjs/common';
import { Interval } from 'node_modules/@nestjs/schedule/dist/decorators/interval.decorator';
import { KafkaProducerService } from 'src/core/payments/services/kafka-producer.service';
import { OutboxRepository } from 'src/db/repository/outbox.repository';

@Injectable()
export class OutboxPublisherService {
  private readonly logger = new Logger(OutboxPublisherService.name);
  private running = false;

  constructor(
    private readonly outboxRepo: OutboxRepository,
    private readonly kafkaProducerService: KafkaProducerService,
  ) {}
  @Interval(5000)
  async publishEvents() {
    if (this.running) return;
    this.running = true;
    try {
      const unpublishedEvents = await this.outboxRepo.findUnpublishedEvents();
      for (const event of unpublishedEvents) {
        this.logger.log(
          `Publishing event ${event.eventType} for payment ${event.paymentId}`,
        );
        await this.kafkaProducerService.sendMessage(event.paymentId, {
          eventId: event.id,
          eventType: event.eventType,
          paymentId: event.paymentId,
          payload: event.payload,
        });

        await this.outboxRepo.markAsPublished(event.id);
      }
    } catch (error) {
      this.logger.error('Error publishing events', error);
    } finally {
      this.running = false;
    }
  }
}
