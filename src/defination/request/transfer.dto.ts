import { IsString, IsUUID, Matches } from 'class-validator';

export class TransferDto {
  @IsUUID()
  from!: string;

  @IsUUID()
  to!: string;

  @IsString()
  @Matches(/^(?=.*[1-9])\d{1,10}(\.\d{1,2})?$/)
  amount!: string;
}

