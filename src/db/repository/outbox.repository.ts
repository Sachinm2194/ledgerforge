import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { OutboxEntity } from '../entities/outbox.entity';

@Injectable()
export class OutboxRepository {
  constructor(
    @InjectRepository(OutboxEntity)
    private readonly repo: Repository<OutboxEntity>,
  ) {}

  async add(
    manager: EntityManager,
    eventType: string,
    paymentId: string,
    amount: string,
  ) {
    await manager.insert(OutboxEntity, {
      eventType,
      paymentId,
      payload: { amount },
      publishedAt: null,
    });
  }
}
