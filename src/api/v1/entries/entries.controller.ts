import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
} from '@nestjs/common';
import { EntriesService } from 'src/core/entries/services/entries.service';
import { TransferDto } from 'src/defination/request/transfer.dto';

@Controller('v1/entries')
export class EntriesController {
  constructor(private readonly service: EntriesService) {}

  @Post('transfer')
  transfer(
    @Body() body: TransferDto,
    @Headers('idempotency-key') key?: string,
  ) {
    const idempotencyKey = key?.trim();
    if (!idempotencyKey || idempotencyKey.length > 100) {
      throw new BadRequestException('Idempotency-Key header is required');
    }
    return this.service.transfer(
      body.from,
      body.to,
      body.amount,
      idempotencyKey,
    );
  }
}
