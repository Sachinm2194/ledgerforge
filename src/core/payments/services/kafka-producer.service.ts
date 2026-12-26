import { Injectable } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducerService {
  private readonly kafka = new Kafka({
    clientId: 'ledgerforge',
    brokers: ['localhost:9092'],
  });
  private producer?: Producer;

  private async connect() {
    if (!this.producer) {
      const producer = this.kafka.producer();
      await producer.connect();
      this.producer = producer;
    }
    return this.producer;
  }
  async sendMessage(key: string, message: object) {
    const producer = await this.connect();
    await producer.send({
      topic: 'payment-events',
      messages: [{ key: key, value: JSON.stringify(message) }],
    });
  }

  async disconnect() {
    await this.producer?.disconnect();
  }
}
