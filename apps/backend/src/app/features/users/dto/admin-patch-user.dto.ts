import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

function optionalTrim(value: unknown): unknown {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== 'string') {
    return value;
  }
  const t = value.trim();
  return t === '' ? undefined : t;
}

function optionalTrimLowerEmail(value: unknown): unknown {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== 'string') {
    return value;
  }
  const t = value.trim().toLowerCase();
  return t === '' ? undefined : t;
}

export class AdminPatchUserDto {
  @IsOptional()
  @Transform(({ value }) => optionalTrim(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  firstName?: string;

  @IsOptional()
  @Transform(({ value }) => optionalTrim(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  lastName?: string;

  @IsOptional()
  @Transform(({ value }) => optionalTrimLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email?: string;
}
