import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module';
import { EntriesModule } from './entries/entries.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [AccountModule, EntriesModule, PaymentsModule],
})
export class CoreModule {}
