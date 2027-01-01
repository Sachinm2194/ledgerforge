import { Module } from '@nestjs/common';
import { DbModule } from 'src/db/bd.module';
import { ApiKeyService } from './serives/api-key.service';
import { ApiKeysController } from 'src/api/v1/api-keys/api-keys.controller';
import { ApiKeyGuard } from './api-key.guard';

@Module({
  imports: [DbModule],
  providers: [ApiKeyService, ApiKeyGuard],
  exports: [ApiKeyService, ApiKeyGuard],
  controllers: [ApiKeysController],
})
export class AuthModule {}
