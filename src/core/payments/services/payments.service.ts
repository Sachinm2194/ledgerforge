import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { EntriesService } from '../../entries/services/entries.service';
import { FakeBankService } from './fake-bank.service';
import {
  AccountRepository,
  OutboxRepository,
  PaymentsRepository,
} from '../../../db/repository';
import { DataSource, EntityManager } from 'typeorm';
import { PaymentEntity } from 'src/db/entities/payment.entity';
import { ShopEntity } from 'src/db/entities/shop.entity';

const normalize = (amount: string) => {
  if (
    typeof amount !== 'string' ||
    !/^\d+(?:\.\d{1,2})?$/.test(amount) ||
    !/[1-9]/.test(amount)
  ) {
    throw new BadRequestException(
      'Amount must be positive and have at most two decimal places',
    );
  }

  const [rupees, paise = ''] = amount.split('.');
  const normalizedRupees = rupees.replace(/^0+(?=\d)/, '');
  if (normalizedRupees.length > 10) {
    throw new BadRequestException(
      'Amount must be positive and have at most two decimal places',
    );
  }
  return `${normalizedRupees}.${paise.padEnd(2, '0')}`;
};

@Injectable()
export class PaymentsService {
  constructor(
    private readonly paymentsRepo: PaymentsRepository,
    private readonly accountsRepo: AccountRepository,
    private readonly bankService: FakeBankService,
    private readonly entriesService: EntriesService,
    private readonly dataSource: DataSource,
    private readonly outboxRepo: OutboxRepository,
  ) {}

  async create(from: string, to: string, rawAmount: string, key: string) {
    const fromAccountId = from.toLowerCase();
    const toAccountId = to.toLowerCase();
    const amount = normalize(rawAmount);

    const source = await this.accountsRepo.findById(fromAccountId);
    // Check if the source account exists and allows negative balance
    if (!source?.allowNegative)
      throw new BadRequestException('from must be a bank account');
    // Check if the destination account not smae as source and exists
    if (
      fromAccountId === toAccountId ||
      !(await this.accountsRepo.exists(toAccountId))
    ) {
      throw new BadRequestException('Invalid receiver');
    }
    const hasShop = await this.dataSource
      .getRepository(ShopEntity)
      .existsBy({ accountId: toAccountId });
    if (!hasShop) {
      throw new BadRequestException('Receiver has no registered shop');
    }

    const id = await this.paymentsRepo.insertIfNew({
      fromAccountId,
      toAccountId,
      amount,
      idempotencyKey: key,
    });

    if (!id) {
      const old = await this.paymentsRepo.findByKey(key);

      if (!old) {
        throw new InternalServerErrorException(
          'Payment for the existing idempotency key could not be found',
        );
      }

      if (
        old.fromAccountId !== fromAccountId ||
        old.toAccountId !== toAccountId ||
        old.amount !== amount
      ) {
        throw new ConflictException('Key already used for a different payment');
      }

      return old;
    }
    const result = await this.bankService.charge(amount); // outside any DB transaction
    await this.finish(await this.findOne(id), result);
    return this.findOne(id);
  }

  async resolve(id: string) {
    const payment = await this.findOne(id);
    const stale =
      payment.status === 'PROCESSING' &&
      Date.now() - payment.createdAt.getTime() > 60_000;
    if (payment.status !== 'UNKNOWN' && !stale) return payment;

    const result = await this.bankService.resolve(payment.amount);
    await this.finish(payment, result);
    return this.findOne(id);
  }

  async refund(id: string) {
    const payment = await this.findOne(id);
    if (payment.status === 'REFUNDED') return payment;
    if (payment.status !== 'SUCCESS') {
      throw new ConflictException('Only successful payments can be refunded');
    }

    await this.dataSource.transaction(async (manager) => {
      const changed = await this.paymentsRepo.changeStatus(
        manager,
        payment.id,
        'SUCCESS',
        'REFUNDED',
      );
      if (!changed) return;

      await this.transferFunds(
        payment.toAccountId,
        payment.fromAccountId,
        payment.amount,
        `refund-${payment.id}`,
        manager,
      );
      await this.outboxRepo.add(
        manager,
        'payment.refunded',
        payment.id,
        payment.amount,
      );
    });
    return this.findOne(id);
  }

  async findOne(id: string) {
    const payment = await this.paymentsRepo.findById(id);
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  private transferFunds(
    fromAccountId: string,
    toAccountId: string,
    amount: string,
    idempotencyKey: string,
    manager?: EntityManager,
  ) {
    return this.entriesService.transfer(
      fromAccountId,
      toAccountId,
      amount,
      idempotencyKey,
      manager,
    );
  }

  private async finish(
    payment: PaymentEntity,
    result: 'SUCCESS' | 'FAILED' | 'UNKNOWN',
  ) {
    if (payment.status !== 'PROCESSING' && payment.status !== 'UNKNOWN') return;

    await this.dataSource.transaction(async (manager) => {
      const changed = await this.paymentsRepo.changeStatus(
        manager,
        payment.id,
        payment.status,
        result,
      );
      if (!changed || result === 'UNKNOWN') return; // someone else did it, or no final answer

      if (result === 'SUCCESS') {
        await this.entriesService.transfer(
          payment.fromAccountId,
          payment.toAccountId,
          payment.amount,
          `payment-${payment.id}`,
          manager,
        );
      }
      await this.outboxRepo.add(
        manager,
        `payment.${result.toLowerCase()}`,
        payment.id,
        payment.amount,
      );
    });
  }
}
