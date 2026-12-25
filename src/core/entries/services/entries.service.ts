import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { AccountEntity } from '../../../db/entities/account.entity';
import { EntriesEntity } from '../../../db/entities/entries.entity';
import { TransactionsEntity } from '../../../db/entities/transactions.entity';
import { EntriesRepository } from '../../../db/repository';
import { DataSource, EntityManager, In } from 'typeorm';

@Injectable()
export class EntriesService {
  constructor(
    private readonly entriesRepository: EntriesRepository,
    private readonly dataSource: DataSource,
  ) {}
  async getAllEntries() {
    return await this.entriesRepository.findAll();
  }

  transfer(
    from: string,
    to: string,
    amount: string,
    key: string,
    manager?: EntityManager,
  ) {
    if (manager) {
      return this.transferWith(manager, from, to, amount, key);
    }
    return this.dataSource.transaction((m) =>
      this.transferWith(m, from, to, amount, key),
    );
  }

  private async transferWith(
    manager: EntityManager,
    from: string,
    to: string,
    amount: string,
    key: string,
  ) {
    const senderId = from.toLowerCase();
    const recipientId = to.toLowerCase();
    if (senderId === recipientId) {
      throw new BadRequestException('Cannot transfer to the same account');
    }
    if (!/^(?=.*[1-9])\d{1,10}(\.\d{1,2})?$/.test(amount)) {
      throw new BadRequestException(
        'Amount must be positive and have at most two decimal places',
      );
    }

    const requestPayload = JSON.stringify({
      from: senderId,
      to: recipientId,
      amount,
    });
    const toTransferReceipt = (transactionId: string, createdAt: Date) => ({
      transactionId,
      status: 'completed',
      createdAt,
      fromAccountId: senderId,
      toAccountId: recipientId,
      amount,
      entries: [
        { accountId: senderId, amount: `-${amount}` },
        { accountId: recipientId, amount },
      ],
    });
    const createdTransactions = await manager.query(
      `INSERT INTO "ledgerforge"."transactions" ("idempotency_key", "request")
         VALUES ($1, $2)
         ON CONFLICT ("idempotency_key") DO NOTHING
         RETURNING "id", "created_at"`,
      [key, requestPayload],
    );
    if (createdTransactions.length === 0) {
      const existingTransaction = await manager.findOneByOrFail(
        TransactionsEntity,
        {
          idempotencyKey: key,
        },
      );
      if (existingTransaction.request !== requestPayload) {
        throw new ConflictException(
          'Idempotency key already used for a different transfer',
        );
      }
      return toTransferReceipt(
        existingTransaction.id,
        existingTransaction.createdAt,
      );
    }

    const transactionId: string = createdTransactions[0].id;
    const createdAt: Date = createdTransactions[0].created_at;

    const accounts = await manager.find(AccountEntity, {
      where: { id: In([senderId, recipientId]) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    if (accounts.length !== 2) {
      throw new BadRequestException('Account not found');
    }

    const sender = accounts.find((account) => account.id === senderId);
    const recipient = accounts.find((account) => account.id === recipientId);
    if (!sender || !recipient) {
      throw new BadRequestException('Account not found');
    }

    const [, debitCount] = await manager.query(
      `UPDATE "ledgerforge"."account"
         SET "balance" = "balance" - $2::numeric
         WHERE "id" = $1
           AND ("allow_negative" = TRUE OR "balance" >= $2::numeric)
         RETURNING "id"`,
      [sender.id, amount],
    );
    if (debitCount !== 1) {
      throw new BadRequestException('Insufficient balance');
    }

    const [, creditCount] = await manager.query(
      `UPDATE "ledgerforge"."account"
         SET "balance" = "balance" + $2::numeric
         WHERE "id" = $1
         RETURNING "id"`,
      [recipient.id, amount],
    );

    if (creditCount !== 1) {
      throw new BadRequestException('Account not found');
    }

    await manager.insert(EntriesEntity, [
      {
        transactionId,
        accountId: sender.id,
        amount: `-${amount}`,
      },
      {
        transactionId,
        accountId: recipient.id,
        amount,
      },
    ]);
    return toTransferReceipt(transactionId, createdAt);
  }
}
