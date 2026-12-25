import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AccountRepository,
  PaymentsRepository,
} from '../../../db/repository';
import { EntriesService } from '../../entries/services/entries.service';
import { FakeBankService } from './fake-bank.service';
import { PaymentsService } from './payments.service';

jest.mock('../../../db/repository', () => ({
  AccountRepository: class AccountRepository {},
  PaymentsRepository: class PaymentsRepository {},
}));

jest.mock('../../entries/services/entries.service', () => ({
  EntriesService: class EntriesService {},
}));

describe('PaymentsService', () => {
  let service: PaymentsService;
  let bank: FakeBankService;

  const fromAccountId = '19b37f39-4db8-4439-bc3d-48a703151b97';
  const toAccountId = '2ca729e9-c10d-4509-a755-64924c7a2438';
  let payment: {
    id: string;
    fromAccountId: string;
    toAccountId: string;
    amount: string;
    status: 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN';
    idempotencyKey: string;
    createdAt: Date;
  };

  const paymentsRepo = {
    insertIfNew: jest.fn(),
    findById: jest.fn(),
    findByKey: jest.fn(),
    setStatus: jest.fn(),
  };
  const accountsRepo = {
    findById: jest.fn(),
    exists: jest.fn(),
  };
  const entriesService = {
    transfer: jest.fn(),
  };

  beforeEach(async () => {
    payment = {
      id: 'payment-id',
      fromAccountId,
      toAccountId,
      amount: '0.00',
      status: 'PROCESSING',
      idempotencyKey: '',
      createdAt: new Date(),
    };
    paymentsRepo.insertIfNew.mockImplementation(
      async (newPayment: Partial<typeof payment>) => {
        payment = {
          ...payment,
          ...newPayment,
          status: 'PROCESSING',
        };
        return payment.id;
      },
    );
    paymentsRepo.findById.mockImplementation(async () => payment);
    paymentsRepo.findByKey.mockImplementation(async () => payment);
    paymentsRepo.setStatus.mockImplementation(
      async (_id: string, status: typeof payment.status) => {
        payment.status = status;
        return { affected: 1 };
      },
    );
    accountsRepo.findById.mockResolvedValue({ allowNegative: true });
    accountsRepo.exists.mockResolvedValue(true);
    entriesService.transfer.mockResolvedValue({});
    bank = new FakeBankService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PaymentsRepository, useValue: paymentsRepo },
        { provide: AccountRepository, useValue: accountsRepo },
        { provide: EntriesService, useValue: entriesService },
        { provide: FakeBankService, useValue: bank },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['100.00', 'SUCCESS', 1],
    ['100.01', 'FAILED', 0],
    ['100.02', 'UNKNOWN', 0],
  ] as const)(
    'handles amount %s as %s',
    async (amount, expectedStatus, transferCount) => {
      const result = await service.create(
        fromAccountId,
        toAccountId,
        amount,
        `key-${amount}`,
      );

      expect(result.status).toBe(expectedStatus);
      expect(entriesService.transfer).toHaveBeenCalledTimes(transferCount);
    },
  );

  it('does not charge again when the same key is retried', async () => {
    const charge = jest.spyOn(bank, 'charge');
    const firstResult = await service.create(
      fromAccountId,
      toAccountId,
      '100.00',
      'same-key',
    );
    paymentsRepo.insertIfNew.mockResolvedValueOnce(undefined);
    paymentsRepo.findByKey.mockResolvedValueOnce(firstResult);
    const retryResult = await service.create(
      fromAccountId,
      toAccountId,
      '100.00',
      'same-key',
    );

    expect(charge).toHaveBeenCalledTimes(1);
    expect(entriesService.transfer).toHaveBeenCalledTimes(1);
    expect(retryResult).toEqual(firstResult);
  });

  it('rejects reuse of a key with different payment details', async () => {
    const charge = jest.spyOn(bank, 'charge');
    await service.create(fromAccountId, toAccountId, '100.00', 'same-key');
    paymentsRepo.insertIfNew.mockResolvedValueOnce(undefined);
    paymentsRepo.findByKey.mockResolvedValueOnce(payment);
    await expect(
      service.create(fromAccountId, toAccountId, '100.01', 'same-key'),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(charge).toHaveBeenCalledTimes(1);
  });

  it('resolves an unknown payment to success and transfers only once', async () => {
    const charge = jest.spyOn(bank, 'charge');
    const resolve = jest.spyOn(bank, 'resolve');
    const firstResult = await service.create(
      fromAccountId,
      toAccountId,
      '100.02',
      'unknown-key',
    );

    expect(firstResult.status).toBe('UNKNOWN');
    expect(entriesService.transfer).not.toHaveBeenCalled();

    const resolvedResult = await service.resolve(firstResult.id);
    const repeatedResult = await service.resolve(firstResult.id);

    expect(charge).toHaveBeenCalledTimes(1);
    expect(resolve).toHaveBeenCalledTimes(1);
    expect(entriesService.transfer).toHaveBeenCalledTimes(1);
    expect(resolvedResult.status).toBe('SUCCESS');
    expect(repeatedResult.status).toBe('SUCCESS');
  });
});
