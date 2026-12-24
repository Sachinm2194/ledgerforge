import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

describe('Ledger', () => {
  let app: INestApplication;
  let bank: string, customer: string, shop: string;

  const http = () => request(app.getHttpServer());
  const create = async (name: string) =>
    (await http().post('/v1/account').send({ name })).body.id;
  const pay = (
    from: string,
    to: string,
    amount: string,
    key: string = randomUUID(),
  ) =>
    http()
      .post('/v1/entries/transfer')
      .set('Idempotency-Key', key)
      .send({ from, to, amount });
  const balance = async (id: string) =>
    (await http().get(`/v1/account/${id}/balance`)).body.balance;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.listen(0);

    bank = await create('test-bank');
    customer = await create('test-customer');
    shop = await create('test-shop');
    await app
      .get(DataSource)
      .query(
        'UPDATE "ledgerforge"."account" SET allow_negative = true WHERE id = $1',
        [bank],
      );
    await pay(bank, customer, '1500.00').expect(201);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('allows only one of two payments at once', async () => {
    const results = await Promise.all([
      pay(customer, shop, '1000.00'),
      pay(customer, shop, '1000.00'),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await balance(customer)).toBe('500.00');
  });

  it('charges once for a repeated key', async () => {
    const key = randomUUID();
    const first = await pay(customer, shop, '100.00', key).expect(201);
    const second = await pay(customer, shop, '100.00', key).expect(201);
    expect(second.body.transactionId).toBe(first.body.transactionId);
    expect(await balance(customer)).toBe('400.00');
  });

  it('rejects the same key with a different amount', async () => {
    const key = randomUUID();
    await pay(customer, shop, '50.00', key).expect(201);
    await pay(customer, shop, '60.00', key).expect(409);
    expect(await balance(customer)).toBe('350.00');
  });
});
