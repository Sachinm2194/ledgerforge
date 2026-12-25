import { Test, TestingModule } from '@nestjs/testing';
import { FakeBankService } from './fake-bank.service';

describe('FakeBankService', () => {
  let service: FakeBankService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FakeBankService],
    }).compile();

    service = module.get<FakeBankService>(FakeBankService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
