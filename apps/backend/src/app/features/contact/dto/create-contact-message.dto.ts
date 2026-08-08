import type { CreateContactMessageRequest } from '@jhnayak-workspace/shared-utility';

export class CreateContactMessageDto implements CreateContactMessageRequest {
  fullName!: string;
  email!: string;
  subject!: string;
  message!: string;
}
