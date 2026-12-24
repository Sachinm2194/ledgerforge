import { Module } from '@nestjs/common';
import { AccountService } from './services/account.service';
import { AccountController } from 'src/api/v1/account/account.controller';
import { DbModule } from '../../db/bd.module';
import { EntriesService } from '../entries/services/entries.service';

@Module({
  imports: [DbModule],
  providers: [AccountService,EntriesService],
  controllers: [AccountController],
  exports: [AccountService,EntriesService],
})
export class AccountModule {}
