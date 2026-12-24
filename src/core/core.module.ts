import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module';
import { EntriesModule } from './entries/entries.module';

@Module({
  imports: [AccountModule, EntriesModule],
})
export class CoreModule {}
