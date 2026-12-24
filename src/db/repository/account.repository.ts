import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AccountEntity } from '../entities/account.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AccountRepository {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly repo: Repository<AccountEntity>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  findById(id: string) {
    return this.repo.findOneBy({ id });
  }

  exists(id: string) {
    return this.repo.existsBy({ id });
  }

  async createAccount(data: { name: string }): Promise<AccountEntity> {
    const account = this.repo.create(data);
    return this.repo.save(account);
  }
}
