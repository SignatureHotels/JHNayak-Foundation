import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export const ADMIN_ADD_USER_ROLES = ['admin', 'country head'] as const;

function trim(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function trimLowerEmail(value: unknown): unknown {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}

export class AdminAddUserDto {
  @Transform(({ value }) => trim(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  firstName!: string;

  @Transform(({ value }) => trim(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  lastName!: string;

  @Transform(({ value }) => trimLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trim(value))
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @IsString()
  @IsIn([...ADMIN_ADD_USER_ROLES])
  role!: string;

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
  marketNames!: string[];
}
