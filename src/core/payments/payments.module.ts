import { Module } from '@nestjs/common';
import { PaymentsService } from './services/payments.service';
import { FakeBankService } from './services/fake-bank.service';
import { DbModule } from '../../db/bd.module';
// import { EntriesModule } from '../entries/entries.module';
import { PaymentsController } from '../../api/v1/payments/payments.controller';
import { PaymentRecoveryService } from './services/payment-recovery.service';
import { EntriesService } from '../entries/services/entries.service';
import { KafkaProducerService } from './services/kafka-producer.service';
import { PaymentConsumerService } from './services/payment-consumer.service';
import { FakeShopController } from 'src/api/v1/fake-shop/fake-shop.controller';
import { WebhookSenderService } from './services/webhook-sender.service';

@Module({
  imports: [DbModule],
  providers: [
    PaymentsService,
    FakeBankService,
    PaymentRecoveryService,
    EntriesService,
    KafkaProducerService,
    PaymentConsumerService,
    WebhookSenderService,
  ],
  exports: [
    PaymentsService,
    FakeBankService,
    PaymentRecoveryService,
    EntriesService,
    KafkaProducerService,
    PaymentConsumerService,
    WebhookSenderService,
  ],
  controllers: [PaymentsController, FakeShopController],
})
export class PaymentsModule {}
