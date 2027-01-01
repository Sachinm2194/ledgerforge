import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { AccountEntity } from 'src/db/entities/account.entity';
import { ShopEntity } from 'src/db/entities/shop.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopsRepo: Repository<ShopEntity>,
    @InjectRepository(AccountEntity)
    private readonly accountsRepo: Repository<AccountEntity>,
  ) {}

  async create(name: string, accountId: string, webhookUrl: string) {
    if (!(await this.accountsRepo.existsBy({ id: accountId }))) {
      throw new BadRequestException('Account not found');
    }
    if (await this.shopsRepo.existsBy({ accountId })) {
      throw new ConflictException('This account already has a shop');
    }
    const webhookSecret = `whsec_${randomBytes(32).toString('hex')}`;
    const shop = await this.shopsRepo.save({
      name,
      accountId,
      webhookUrl,
      webhookSecret,
    });
    return { id: shop.id, webhookSecret }; // shown only once
  }
}
