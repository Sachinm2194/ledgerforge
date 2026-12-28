import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

export type DeliveryStatus = 'PENDING' | 'DELIVERED' | 'DEAD';

@Entity({ name: 'webhook_deliveries', schema: 'ledgerforge' })
export class WebhookDeliveryEntity {
  @PrimaryColumn({ name: 'event_id', type: 'uuid' })
  eventId!: string;          // same event can't be saved twice

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;   // what we send to the shop

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status!: DeliveryStatus;

  @Column({ type: 'int', default: 0 })
  attempts!: number;         // how many times we tried

  @Column({ name: 'next_attempt_at', type: 'timestamptz', default: () => 'now()' })
  nextAttemptAt!: Date;      // when to try next

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}