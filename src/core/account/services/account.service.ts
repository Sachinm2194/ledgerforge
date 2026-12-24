import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountRepository } from 'src/db/repository/account.repository';
import { CreateAccountDto } from 'src/defination/request/craeate-account.dto';

@Injectable()
export class AccountService {
  constructor(private readonly accountsService: AccountRepository) {}

  async getAllAccounts() {
    return await this.accountsService.findAll();
  }

  async getBalance(id: string) {
    const account = await this.accountsService.findById(id);
    if (!account) {
      throw new NotFoundException('Account not found');
    }
    return { accountId: account.id, balance: account.balance };
  }

  async createAccount(accountData: CreateAccountDto) {
    return this.accountsService.createAccount({
      name: accountData.name.trim(),
    });
  }
}
