import { Module } from '@nestjs/common';
import { PaymentsService } from './services/payments.service';
import { FakeBankService } from './services/fake-bank.service';
import { DbModule } from '../../db/bd.module';
// import { EntriesModule } from '../entries/entries.module';
import { PaymentsController } from '../../api/payments/payments.controller';
import { PaymentRecoveryService } from './services/payment-recovery.service';
import { EntriesService } from '../entries/services/entries.service';

@Module({
  imports: [DbModule],
  providers: [PaymentsService, FakeBankService, PaymentRecoveryService,EntriesService,],
  exports: [PaymentsService, FakeBankService, PaymentRecoveryService,EntriesService],
  controllers: [PaymentsController],
})
export class PaymentsModule {}
