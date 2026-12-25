import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from './entities/account.entity';
import { TransactionsEntity } from './entities/transactions.entity';
import { EntriesEntity } from './entities/entries.entity';
import { PaymentEntity } from './entities/payment.entity';
import {
  AccountRepository,
  EntriesRepository,
  PaymentsRepository,
} from './repository';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const requireFromProject = createRequire(resolve(process.cwd(), 'package.json'));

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
    ]),
  ],
  providers: [AccountRepository, EntriesRepository, PaymentsRepository],
  exports: [AccountRepository, EntriesRepository, PaymentsRepository],
})
export class DbModule {}