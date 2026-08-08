import { IsString, MaxLength, MinLength } from 'class-validator';
import type { UpdateDonationPaymentDetailsRequest } from '@jhnayak-workspace/shared-utility';

export class UpdateDonationPaymentDetailsDto implements UpdateDonationPaymentDetailsRequest {
  @IsString() @MinLength(1) @MaxLength(160) accountHolderName!: string;
  @IsString() @MinLength(1) @MaxLength(160) bankName!: string;
  @IsString() @MinLength(1) @MaxLength(80) accountNumber!: string;
  @IsString() @MinLength(1) @MaxLength(80) accountType!: string;
  @IsString() @MinLength(1) @MaxLength(40) ifscCode!: string;
  @IsString() @MinLength(1) @MaxLength(160) branchName!: string;
  @IsString() @MaxLength(160) upiId!: string;
  @IsString() @MaxLength(500) qrImageUrl!: string;
  @IsString() @MaxLength(1000) paymentNote!: string;
}
