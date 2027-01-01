import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from 'src/core/auth/api-key.guard';
import { ShopsService } from 'src/core/shops/services/shops.service';
import { CreateShopDto } from 'src/defination/request/create-shop.dto';

@Controller('v1/shops')
@UseGuards(ApiKeyGuard)
export class ShopsController {
  constructor(private readonly shopService: ShopsService) {}

  @Post()
  create(@Body() body: CreateShopDto) {
    return this.shopService.create(body.name, body.accountId, body.webhookUrl);
  }
}
