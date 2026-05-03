import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ADMIN_ADD_USER_ROLES } from './admin-add-user.dto';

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

  @IsOptional()
  @Transform(({ value }) => optionalTrim(value))
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;

  @IsOptional()
  @Transform(({ value }) => optionalTrim(value))
  @IsString()
  @IsIn([...ADMIN_ADD_USER_ROLES])
  role?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((v: unknown) => String(v ?? '').trim()).filter(Boolean)
      : value
  )
  marketNames?: string[];
}
