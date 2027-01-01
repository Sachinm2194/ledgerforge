import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'shops', schema: 'ledgerforge' })
export class ShopEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ name: 'account_id', type: 'uuid', unique: true })
  accountId!: string;

  @Column({ name: 'webhook_url', type: 'varchar', length: 500 })
  webhookUrl!: string;

  // not hashed: we need the real value to sign messages
  @Column({ name: 'webhook_secret', type: 'varchar', length: 100, select: false })
  webhookSecret!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}