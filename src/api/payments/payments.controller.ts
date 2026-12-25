import {
  Controller,
  Post,
  Headers,
  Body,
  BadRequestException,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { PaymentsService } from 'src/core/payments/services/payments.service';
import { TransferDto } from 'src/defination/request/transfer.dto';

@Controller('v1/payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}
  @Post()
  create(@Body() body: TransferDto, @Headers('idempotency-key') key?: string) {
    const idempotencyKey = key?.trim();
    if (!idempotencyKey || idempotencyKey.length > 100) {
      throw new BadRequestException('Idempotency-Key header is required');
    }
    return this.service.create(body.from, body.to, body.amount, idempotencyKey);
  }
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post(':id/resolve')
  resolve(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.resolve(id);
  }

  @Post(':id/refund')
  refund(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.refund(id);
  }
}
