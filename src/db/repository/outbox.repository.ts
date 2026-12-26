import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, IsNull, Repository } from 'typeorm';
import { OutboxEntity } from '../entities/outbox.entity';

@Injectable()
export class OutboxRepository {
  constructor(
    @InjectRepository(OutboxEntity)
    private readonly repo: Repository<OutboxEntity>,
    private readonly datasource: DataSource,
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
  findUnpublishedEvents() {
    return this.repo.find({
      where: { publishedAt: IsNull() },
      order: { createdAt: 'ASC' },
      take: 20,
    });
  }

  markAsPublished(id: string) {
    return this.repo.update({ id }, { publishedAt: new Date() });
  }
}
