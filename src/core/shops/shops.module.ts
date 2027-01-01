import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from 'src/db/entities/account.entity';
import { ShopEntity } from 'src/db/entities/shop.entity';
import { DbModule } from 'src/db/bd.module';
import { ShopsController } from 'src/api/v1/shops/shops.controller';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ShopsService } from './services/shops.service';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity, AccountEntity]), DbModule],
  providers: [ShopsService, ApiKeyGuard],
  controllers: [ShopsController],
})
export class ShopsModule {}

