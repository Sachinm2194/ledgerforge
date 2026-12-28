import {
  Body,
  Controller,
  Get,
  Logger,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';

@Controller('v1/fake-shop')
export class FakeShopController {
  private readonly logger = new Logger(FakeShopController.name);
  private online = true;
  private received: Record<string, unknown>[] = [];

  @Post('webhook')
  recieve(@Body() body: Record<string, unknown>) {
    if (!this.online) {
      throw new ServiceUnavailableException('Shop is offline');
    }
    this.received.push(body);
    this.logger.log(`Shop recieved ${body.type}`);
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
