import { Module } from '@nestjs/common';
import { EntriesService } from './services/entries.service';
import { DbModule } from 'src/db/bd.module';
import { EntriesController } from 'src/api/v1/entries/entries.controller';

@Module({
  imports: [DbModule],
  providers: [EntriesService],
  exports: [EntriesService],
  controllers: [EntriesController],
})
export class EntriesModule {}
