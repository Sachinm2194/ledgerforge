import { NotFoundException } from '@nestjs/common';
import { ApiKeyEntity } from 'src/db/entities/api-key.entity';

// admin can see all; a shop only its own account
export function assertOwner(key: ApiKeyEntity, accountId: string) {
  if (key.role === 'shop' && key.accountId !== accountId.toLowerCase()) {
    throw new NotFoundException('Not found');
  }
}
