import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module';
import { EntriesModule } from './entries/entries.module';
import { PaymentsModule } from './payments/payments.module';
import { OutboxModule } from './outbox/outbox.module';

@Module({
  imports: [AccountModule, EntriesModule, PaymentsModule, OutboxModule],
})
export class CoreModule {}
