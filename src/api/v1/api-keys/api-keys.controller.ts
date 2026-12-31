import {
  Body,
  Controller,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiKeyGuard } from '../../../core/auth/api-key.guard';
import { ApiKeyService } from 'src/core/auth/serives/api-key.service';

@Controller('v1/api-keys')
@UseGuards(ApiKeyGuard)
export class ApiKeysController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Post()
  create(@Body('accountId', ParseUUIDPipe) accountId: string) {
    return this.apiKeyService.createShopKey(accountId);
  }
}
