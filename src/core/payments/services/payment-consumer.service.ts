import { Injectable, Logger } from '@nestjs/common';
import { Kafka } from 'kafkajs';

@Injectable()
export class PaymentConsumerService {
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
