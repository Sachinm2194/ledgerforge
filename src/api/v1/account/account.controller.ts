import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { AccountService } from '../../../core/account/services/account.service';
import { CreateAccountDto } from '../../../defination/request/craeate-account.dto';

@Controller('v1/account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  findAll() {
    return this.accountService.getAllAccounts();
  }
  @Get(':id/balance')
  getBalance(@Param('id', ParseUUIDPipe) id: string) {
    return this.accountService.getBalance(id);
  }

  @Post()
  create(@Body() accountData: CreateAccountDto) {
    return this.accountService.createAccount(accountData);
  }
}
