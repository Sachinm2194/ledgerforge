import { Module } from '@nestjs/common';
import { OutboxPublisherService } from './services/outbox-publisher.service';
import { DbModule } from 'src/db/bd.module';

@Module({
    imports: [DbModule],
    providers: [OutboxPublisherService],
    exports: [OutboxPublisherService],
})
export class OutboxModule {}
