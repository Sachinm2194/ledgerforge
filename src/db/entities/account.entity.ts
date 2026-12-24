import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'account', schema: 'ledgerforge' })
export class AccountEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ name: 'allow_negative', type: 'boolean', default: false })
  allowNegative!: boolean;

  @Column({ type: 'numeric', precision: 20, scale: 2, default: 0 })
  balance!: string;
}
