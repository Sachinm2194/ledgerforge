import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../../../core/account/services/account.service';
import { CreateAccountDto } from '../../../defination/request/craeate-account.dto';
import { ApiKeyGuard, Roles } from 'src/core/auth/api-key.guard';
import { assertOwner } from 'src/core/auth/serives/assert-owner';

@Controller('v1/account')
@UseGuards(ApiKeyGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  findAll() {
    return this.accountService.getAllAccounts();
  }
  // @Get(':id/balance')
  // getBalance(@Param('id', ParseUUIDPipe) id: string) {
  //   return this.accountService.getBalance(id);
  // }
  
  @Get(':id/balance')
  @Roles('admin', 'shop')
  getBalance(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    assertOwner(req.apiKey, id);
    return this.accountService.getBalance(id);
  }

  @Post()
  create(@Body() accountData: CreateAccountDto) {
    return this.accountService.createAccount(accountData);
  }
}
