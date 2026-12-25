import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { EntriesService } from '../../entries/services/entries.service';
import { FakeBankService } from './fake-bank.service';
import { AccountRepository, PaymentsRepository } from '../../../db/repository';

const normalize = (amount: string) => {
  const [rupees, paise = ''] = amount.split('.');
  return `${Number(rupees)}.${paise.padEnd(2, '0')}`;
};

@Injectable()
export class PaymentsService {
  constructor(
    private readonly paymentsRepo: PaymentsRepository,
    private readonly accountsRepo: AccountRepository,
    private readonly bankRepo: FakeBankService,
    private readonly entriesRepo: EntriesService,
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
    const result = await this.bankRepo.charge(amount); // outside any DB transaction
    if (result !== 'SUCCESS') {
      await this.paymentsRepo.setStatus(id, result);
      return this.findOne(id);
    }

    await this.transferFunds(
      fromAccountId,
      toAccountId,
      amount,
      `payment-${id}`,
    );
    await this.paymentsRepo.setStatus(id, 'SUCCESS');
    return this.findOne(id);
  }

  async resolve(id: string) {
    const payment = await this.findOne(id);
    const stale =
      payment.status === 'PROCESSING' &&
      Date.now() - payment.createdAt.getTime() > 60_000;
    if (payment.status !== 'UNKNOWN' && !stale) return payment;

    const result = await this.bankRepo.resolve(payment.amount);
    if (result === 'SUCCESS') {
      await this.transferFunds(
        payment.fromAccountId,
        payment.toAccountId,
        payment.amount,
        `payment-${payment.id}`,
      );
    }

    await this.paymentsRepo.setStatus(payment.id, result);
    return this.findOne(payment.id);
  }

  async refund(id: string) {
    const payment = await this.findOne(id);
    if (payment.status === 'REFUNDED') return payment;
    if (payment.status !== 'SUCCESS') {
      throw new ConflictException('Only successful payments can be refunded');
    }

    await this.transferFunds(
      payment.toAccountId,
      payment.fromAccountId,
      payment.amount,
      `refund-${payment.id}`,
    );
    await this.paymentsRepo.setStatus(payment.id, 'REFUNDED');
    return this.findOne(payment.id);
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
  ) {
    return this.entriesRepo.transfer(
      {
        from: fromAccountId,
        to: toAccountId,
        amount,
      },
      idempotencyKey,
    );
  }
}
