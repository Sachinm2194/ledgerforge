import { Module } from '@nestjs/common';
import { PaymentsService } from './services/payments.service';
import { FakeBankService } from './services/fake-bank.service';
import { DbModule } from '../../db/bd.module';
import { EntriesModule } from '../entries/entries.module';
import { PaymentsController } from '../../api/payments/payments.controller';
import { PaymentRecoveryService } from './services/payment-recovery.service';

@Module({
  imports: [DbModule, EntriesModule],
  providers: [PaymentsService, FakeBankService, PaymentRecoveryService],
  exports: [PaymentsService, FakeBankService, PaymentRecoveryService],
  controllers: [PaymentsController],
})
export class PaymentsModule {}
