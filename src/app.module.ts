import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './db/bd.module';
import { CoreModule } from './core/core.module';

@Module({
  imports: [
    DbModule,CoreModule,
  ],
  
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
