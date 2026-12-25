import { Module } from '@nestjs/common';
import { AccountService } from './services/account.service';
import { AccountController } from 'src/api/v1/account/account.controller';
import { DbModule } from '../../db/bd.module';

@Module({
  imports: [DbModule],
  providers: [AccountService],
  controllers: [AccountController],
  exports: [AccountService],
})
export class AccountModule {}
