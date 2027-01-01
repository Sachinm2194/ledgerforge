import { IsNotEmpty, IsString, IsUrl, IsUUID, MaxLength } from "class-validator";

export class CreateShopDto {
  @IsString() @IsNotEmpty() @MaxLength(100) name!: string;
  @IsUUID() accountId!: string;
  @IsUrl({ require_tld: false }) @MaxLength(500) webhookUrl!: string;
}
