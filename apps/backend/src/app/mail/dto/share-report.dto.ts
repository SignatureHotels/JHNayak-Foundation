import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';



function trimLowerEmail(value: unknown): unknown {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'string') return value;
  const t = value.trim().toLowerCase();
  return t === '' ? undefined : t;
}

function trimOptionalEmptyToUndefined(value: unknown): unknown {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'string') return value;
  const t = value.trim();
  return t === '' ? undefined : t;
}

export class ShareReportDto {
  @Transform(({ value }) => trimLowerEmail(value))
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  to!: string;

  @IsOptional()
  @Transform(({ value }) => trimOptionalEmptyToUndefined(value))
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsOptional()
  @Transform(({ value }) => trimOptionalEmptyToUndefined(value))
  @IsString()
  @MaxLength(10_000)
  message?: string;

  @IsOptional()
  @Transform(({ value }) => trimOptionalEmptyToUndefined(value))
  @IsString()
  @MaxLength(50_000)
  htmlBody?: string;
}
