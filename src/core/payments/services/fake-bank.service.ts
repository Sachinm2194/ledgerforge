import { Injectable } from '@nestjs/common';

@Injectable()
export class FakeBankService {
  private async waitForBank(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async charge(amount: string): Promise<'SUCCESS' | 'FAILED' | 'UNKNOWN'> {
    await this.waitForBank();
    const cents = amount.split('.')[1];

    switch (cents) {
      case '01':
        return 'FAILED';
      case '02':
        return 'UNKNOWN';
      default:
        return 'SUCCESS';
    }
  }

  async resolve(amount: string): Promise<'SUCCESS' | 'FAILED' | 'UNKNOWN'> {
    await this.waitForBank();
    return amount.split('.')[1] === '02' ? 'SUCCESS' : 'UNKNOWN';
  }
}
