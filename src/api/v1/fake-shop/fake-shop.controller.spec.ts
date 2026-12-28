import { Test, TestingModule } from '@nestjs/testing';
import { FakeShopController } from './fake-shop.controller';

describe('FakeShopController', () => {
  let controller: FakeShopController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FakeShopController],
    }).compile();

    controller = module.get<FakeShopController>(FakeShopController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
