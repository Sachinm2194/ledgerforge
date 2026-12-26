import { Module } from '@nestjs/common';
import { OutboxPublisherService } from './services/outbox-publisher.service';
import { DbModule } from 'src/db/bd.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
    imports: [DbModule,PaymentsModule],
    providers: [OutboxPublisherService],
    exports: [OutboxPublisherService],
})
export class OutboxModule {}
