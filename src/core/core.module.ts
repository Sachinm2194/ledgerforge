import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module';
import { EntriesModule } from './entries/entries.module';
import { PaymentsModule } from './payments/payments.module';
import { OutboxModule } from './outbox/outbox.module';
import { AuthModule } from './auth/auth.module';
import { ShopsModule } from './shops/shops.module';

@Module({
  imports: [AccountModule, EntriesModule, PaymentsModule, OutboxModule,AuthModule, ShopsModule],
})
export class CoreModule {}
