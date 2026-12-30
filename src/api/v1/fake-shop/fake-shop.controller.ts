import {
  Body,
  Controller,
  Get,
  Headers,
  Logger,
  Post,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { createHmac, timingSafeEqual, } from 'crypto';

@Controller('v1/fake-shop')
export class FakeShopController {
  private readonly logger = new Logger(FakeShopController.name);
  private online = true;
  private received: Record<string, unknown>[] = [];

  @Post('webhook')
  @Post('webhook')
  receive(
    @Req() req: RawBodyRequest<Request>,
    @Body() body: Record<string, unknown>,
    @Headers('x-timestamp') timestamp = '',
    @Headers('x-signature') signature = '',
  ) {
    if (!this.online) throw new ServiceUnavailableException('Shop is offline');

    const expected = Buffer.from(
      createHmac('sha256', process.env.WEBHOOK_SECRET!)
        .update(`${timestamp}.${req.rawBody}`)
        .digest('hex'),
    );
    const given = Buffer.from(signature);
    const fresh = Math.abs(Date.now() - Number(timestamp)) < 5 * 60_000;

    if (
      !fresh ||
      given.length !== expected.length ||
      !timingSafeEqual(given, expected)
    ) {
      throw new UnauthorizedException('Invalid signature');
    }
    this.received.push(body);
    this.logger.log(`Shop received ${body.eventType}`);
    return { ok: true };
  }
  @Post('offline')
  goOffline() {
    this.online = false;
    return { online: this.online };
  }
  @Post('online')
  goOnline() {
    this.online = true;
    return { online: this.online };
  }
  @Get('received')
  list() {
    return this.received;
  }
}
