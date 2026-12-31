import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { ApiRole } from 'src/db/entities/api-key.entity';
import { ApiKeyRepository } from 'src/db/repository';

export const hashKey = (key: string) =>
  createHash('sha256').update(key).digest('hex');

@Injectable()
export class ApiKeyService implements OnModuleInit {
  private readonly logger = new Logger(ApiKeyService.name);

  constructor(private readonly apiKeyRepo: ApiKeyRepository) {}

  async onModuleInit() {
    if (await this.apiKeyRepo.hasAdmin()) return;
    const { apiKey } = await this.create('admin', null);
    this.logger.warn(`Admin API key (save it now): ${apiKey}`);
  }

  async create(role: ApiRole, accountId: string | null) {
    const apiKey = `lf_${randomBytes(32).toString('hex')}`;
    const saved = await this.apiKeyRepo.save(hashKey(apiKey), role, accountId);
    return { id: saved.id, apiKey };
  }
  createShopKey(accountId: string) {
    return this.create('shop', accountId);
  }
}
