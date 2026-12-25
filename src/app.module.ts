import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './db/bd.module';
import { CoreModule } from './core/core.module';
import { ScheduleModule } from 'node_modules/@nestjs/schedule/dist/schedule.module';

@Module({
  imports: [
    DbModule,CoreModule,
    ScheduleModule.forRoot()
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
