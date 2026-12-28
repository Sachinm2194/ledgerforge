import { CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity({ schema: 'ledgerforge', name: 'proccessed_events' })

export class ProcessedEventEntity {
  @PrimaryColumn({ name: 'event_id', type: 'uuid' })
  eventId!: string;

  @CreateDateColumn({ name: 'proccessed_at', type: 'timestamptz' })
  proccessedAt!: Date;
}
