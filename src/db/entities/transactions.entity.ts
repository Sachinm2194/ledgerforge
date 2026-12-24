import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'transactions', schema: 'ledgerforge' })
export class TransactionsEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    length: 100,
    unique: true,
    nullable: true,
  })
  idempotencyKey!: string | null;

  @Column({ type: 'text', nullable: true })
  request!: string | null;
}
