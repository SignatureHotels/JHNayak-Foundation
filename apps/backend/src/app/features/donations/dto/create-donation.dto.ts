import type { CreateDonationRequest } from '@jhnayak-workspace/shared-utility';

export class CreateDonationDto implements CreateDonationRequest {
  frequency!: CreateDonationRequest['frequency'];
  amount!: number;
  designation!: string;
  firstName!: string;
  lastName!: string;
  email!: string;
  panNumber!: string;
}
