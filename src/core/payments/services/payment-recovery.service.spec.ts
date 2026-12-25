import { Test, TestingModule } from '@nestjs/testing';
import { PaymentRecoveryService } from './payment-recovery.service';

describe('PaymentRecoveryService', () => {
  let service: PaymentRecoveryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymentRecoveryService],
    }).compile();

    service = module.get<PaymentRecoveryService>(PaymentRecoveryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
