import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from './entities/account.entity';
import { TransactionsEntity } from './entities/transactions.entity';
import { EntriesEntity } from './entities/entries.entity';
import { AccountRepository } from './repository/account.repository';
import { EntriesRepository } from './repository/entries.repository';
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
    TypeOrmModule.forFeature([AccountEntity, TransactionsEntity, EntriesEntity]),
  ],
  providers: [AccountRepository,EntriesRepository],
  exports: [AccountRepository,EntriesRepository],
})
export class DbModule {}