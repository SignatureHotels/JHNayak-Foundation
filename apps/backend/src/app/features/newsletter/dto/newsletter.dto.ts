import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

function trimToLowerEmail(value: unknown): unknown {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}

function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class SubscribeNewsletterDto {
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class SendNewsletterCampaignDto {
  @IsIn(['story', 'program'])
  contentType!: 'story' | 'program';

  @IsOptional()
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MaxLength(160)
  itemId?: string;

  @IsOptional()
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MaxLength(180)
  subject?: string;
}
