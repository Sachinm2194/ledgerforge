import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type ApiRole = 'admin' | 'shop';

@Entity({ name: 'api_keys', schema: 'ledgerforge' })
export class ApiKeyEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'key_hash', type: 'varchar', length: 64, unique: true })
  keyHash!: string; // never store the key itself

  @Column({ type: 'varchar', length: 10 })
  role!: ApiRole;

  @Column({ name: 'account_id', type: 'uuid', nullable: true })
  accountId!: string | null; // the shop's account; empty for admin

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null; // set this to disable a key

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
