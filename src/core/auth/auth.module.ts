import { Module } from '@nestjs/common';
import { DbModule } from 'src/db/bd.module';
import { ApiKeyService } from './serives/api-key.service';
import { ApiKeyRepository } from 'src/db/repository';
import { ApiKeysController } from 'src/api/v1/api-keys/api-keys.controller';

@Module({
  imports: [DbModule],
  providers: [ApiKeyService],
  exports: [ApiKeyService],
  controllers:[ApiKeysController]
})
export class AuthModule {}
