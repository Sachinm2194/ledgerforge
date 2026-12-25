import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentEntity, PaymentStatus } from '../entities/payment.entity';
import { EntityManager, LessThan, Repository } from 'typeorm';

@Injectable()
export class PaymentsRepository {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repo: Repository<PaymentEntity>,
  ) {}

  findAll() {
    return this.repo.find();
  }
  findById(id: string) {
    return this.repo.findOneBy({ id });
  }
  findByKey(idempotencyKey: string) {
    return this.repo.findOneBy({ idempotencyKey });
  }
  setStatus(id: string, status: PaymentStatus) {
    return this.repo.update(id, { status });
  }

  async insertIfNew(
    payment: Partial<PaymentEntity>,
  ): Promise<string | undefined> {
    const result = await this.repo
      .createQueryBuilder()
      .insert()
      .values(payment)
      .orIgnore()
      .returning('id')
      .execute();
    return result.raw[0]?.id;
  }

  findStuck() {
    const oneMinuteAgo = new Date(Date.now() - 60_000);
    return this.repo.find({
      where: [
        { status: 'UNKNOWN' },
        { status: 'PROCESSING', createdAt: LessThan(oneMinuteAgo) },
      ],
      order: { createdAt: 'ASC' },
      take: 20,
    });
  }

  // changes the status only if it is still the old one
  async changeStatus(
    manager: EntityManager,
    id: string,
    from: PaymentStatus,
    to: PaymentStatus,
  ) {
    const result = await manager.update(
      PaymentEntity,
      { id, status: from },
      { status: to },
    );
    return result.affected === 1;
  }
}
