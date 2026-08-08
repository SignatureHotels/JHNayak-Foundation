import type { CreateVolunteerApplicationRequest } from '@jhnayak-workspace/shared-utility';

export class CreateVolunteerApplicationDto
  implements CreateVolunteerApplicationRequest
{
  fullName!: string;
  email!: string;
  phone!: string;
  dateOfBirth!: string;
  currentCity!: string;
  interests!: string[];
  skills!: string[];
  motivation!: string;
}
