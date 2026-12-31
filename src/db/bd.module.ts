import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from './entities/account.entity';
import { TransactionsEntity } from './entities/transactions.entity';
import { EntriesEntity } from './entities/entries.entity';
import { PaymentEntity } from './entities/payment.entity';
import {
  AccountRepository,
  ApiKeyRepository,
  EntriesRepository,
  OutboxRepository,
  PaymentsRepository,
} from './repository';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { OutboxEntity } from './entities/outbox.entity';
import {  ProcessedEventEntity } from './entities/processed-event.entity';
import { WebhookDeliveryEntity } from './entities/webhook-delivery.entity';
import { ApiKeyEntity } from './entities/api-key.entity';

const requireFromProject = createRequire(
  resolve(process.cwd(), 'package.json'),
);

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...requireFromProject('./ormconfig.json'),
        autoLoadEntities: true,
      }),
    }),
    TypeOrmModule.forFeature([
      AccountEntity,
      TransactionsEntity,
      EntriesEntity,
      PaymentEntity,
      OutboxEntity,
      ProcessedEventEntity,
      WebhookDeliveryEntity ,
      ApiKeyEntity
    ]),
  ],
  providers: [
    AccountRepository,
    ApiKeyRepository,
    EntriesRepository,
    PaymentsRepository,
    OutboxRepository,
  ],
  exports: [
    AccountRepository,
    ApiKeyRepository,
    EntriesRepository,
    PaymentsRepository,
    OutboxRepository,
  ],
})
export class DbModule {}
