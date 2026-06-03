import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

function trimToLowerEmail(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  return value.trim().toLowerCase();
}

function trimString(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  return value.trim();
}

export class LoginDto {
  /** F7: require presence so `{}` fails ValidationPipe (400), not service/SQL (500). */
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trimString(value))
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class SignupInitDto {
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  first_name!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  last_name!: string;
}

export class SignupCompleteDto {
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(16)
  otp!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}

export class ForgotPasswordDto {
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @Transform(({ value }) => trimToLowerEmail(value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(16)
  otp!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}

export class ChangePasswordDto {
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword!: string;

  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}
