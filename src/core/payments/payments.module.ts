import { Module } from '@nestjs/common';
import { PaymentsService } from './services/payments.service';
import { FakeBankService } from './services/fake-bank.service';
import { DbModule } from '../../db/bd.module';
import { EntriesModule } from '../entries/entries.module';
import { PaymentsController } from '../../api/payments/payments.controller';

@Module({
  imports: [DbModule, EntriesModule],
  providers: [PaymentsService, FakeBankService],
  exports: [PaymentsService, FakeBankService],
  controllers: [PaymentsController],
})
export class PaymentsModule {}
