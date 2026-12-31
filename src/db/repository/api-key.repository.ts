import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiKeyEntity, ApiRole } from '../entities/api-key.entity';
import { IsNull, Repository } from 'typeorm';

@Injectable()
export class ApiKeyRepository {
  constructor(
    @InjectRepository(ApiKeyEntity)
    private readonly repo: Repository<ApiKeyEntity>,
  ) {}

  save(keyHash: string, role: ApiRole, accountId: string | null) {
    return this.repo.save({ keyHash, role, accountId });
  }
  findActive(keyHash: string) {
    return this.repo.findOneBy({ keyHash, revokedAt: IsNull() });
  }

  hasAdmin() {
    return this.repo.existsBy({ role: 'admin', revokedAt: IsNull() });
  }
}
