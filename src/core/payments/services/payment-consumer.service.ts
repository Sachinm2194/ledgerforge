import { Injectable, Logger } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import { ProcessedEventEntity } from 'src/db/entities/processed-event.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class PaymentConsumerService {
  constructor(private readonly dataSource: DataSource) {}
  private readonly logger = new Logger(PaymentConsumerService.name);
  private readonly consumer = new Kafka({
    clientId: 'ledgerforge',
    brokers: ['localhost:9092'],
  }).consumer({ groupId: 'payment-consumer-group' });

  onModuleInit() {
    void this.startConsumer();
  }
  async startConsumer() {
    try {
      await this.consumer.connect();
      await this.consumer.subscribe({
        topic: 'payment-events',
        fromBeginning: true,
      });
      await this.consumer.run({
        eachMessage: async ({ message }) => {
          const event = JSON.parse(message.value!.toString());
          const result = await this.dataSource
            .createQueryBuilder()
            .insert()
            .into(ProcessedEventEntity)
            .values({ eventId: event.eventId })
            .orIgnore()
            .returning('event_id')
            .execute();

          if (result.raw.length == 0) {
            this.logger.warn(`Duplicate Event ignored :${event.eventId}`);
          }
          
          this.logger.log(
            `Received ${event.eventType} for payment ${event.paymentId}`,
          );

        },
      });
    } catch (error) {
      this.logger.error('Consumer could not start, retrying in 10s', error);
      setTimeout(() => void this.startConsumer(), 10_000);
    }
  }
  async onModuleDestroy() {
    await this.consumer.disconnect();
  }
}
