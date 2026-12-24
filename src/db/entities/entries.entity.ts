import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import { TransactionsEntity } from './transactions.entity';
import { AccountEntity } from './account.entity';

@Entity({ name: 'entries ', schema: 'ledgerforge' })
export class EntriesEntity {
  @PrimaryGeneratedColumn( 'uuid' )
  id!: string;

  @Column({ name: 'transaction_id', type: 'uuid' })
  transactionId!: string;

  @ManyToOne(() => TransactionsEntity, { nullable: false })
  @JoinColumn({ name: 'transaction_id' })
  transaction?: TransactionsEntity;

  @Column({ name: 'account_id', type: 'uuid' })
  accountId!: string;

  @ManyToOne(() => AccountEntity, { nullable: false })
  @JoinColumn({ name: 'account_id' })
  account?: AccountEntity;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  amount!: string;
}
