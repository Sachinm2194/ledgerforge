import {
  Controller,
  Post,
  Headers,
  Body,
  BadRequestException,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiKeyGuard, Roles } from 'src/core/auth/api-key.guard';
import { assertOwner } from 'src/core/auth/serives/assert-owner';
import { PaymentsService } from 'src/core/payments/services/payments.service';
import { TransferDto } from 'src/defination/request/transfer.dto';

@Controller('v1/payments')
@UseGuards(ApiKeyGuard)
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post()
  @Roles('admin', 'shop')
  create(
    @Body() body: TransferDto,
    @Req() req: any,
    @Headers('idempotency-key') key?: string,
  ) {
    assertOwner(req.apiKey, body.to); // a shop collects only for itself
    if (!key || key.length > 100) {
      throw new BadRequestException('Idempotency-Key header is required');
    }
    return this.service.create(body.from, body.to, body.amount, key);
  }

  @Get(':id')
  @Roles('admin', 'shop')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const payment = await this.service.findOne(id);
    assertOwner(req.apiKey, payment.toAccountId);
    return payment;
  }

  @Post(':id/resolve')
  resolve(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.resolve(id);
  }

  @Post(':id/refund')
  @Roles('admin', 'shop')
  async refund(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const payment = await this.service.findOne(id);
    assertOwner(req.apiKey, payment.toAccountId);
    return this.service.refund(id);
  }
}
