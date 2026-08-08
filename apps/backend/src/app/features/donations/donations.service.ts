import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  CreateDonationRequest,
  DonationResponse,
} from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../common/query-engine';

type DonationInsertRow = {
  id: number;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

@Injectable()
export class DonationsService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async createDonation(
    payload: CreateDonationRequest
  ): Promise<DonationResponse> {
    const donation = this.normalizeDonation(payload);

    const result = await this.queryEngine.executeSql`
      INSERT INTO public.donations (
        frequency,
        amount,
        designation,
        first_name,
        last_name,
        email,
        pan_number
      )
      VALUES (
        ${donation.frequency},
        ${donation.amount},
        ${donation.designation},
        ${donation.firstName},
        ${donation.lastName},
        ${donation.email},
        ${donation.panNumber}
      )
      RETURNING id
    `;

    const row = result.rows[0] as DonationInsertRow;

    return {
      id: row.id,
      status: 'pending',
      message:
        'Donation details received. Secure payment integration can continue from this record.',
    };
  }

  private normalizeDonation(
    payload: CreateDonationRequest
  ): CreateDonationRequest {
    const frequency = payload.frequency;
    const amount = Number(payload.amount);
    const designation = payload.designation?.trim();
    const firstName = payload.firstName?.trim();
    const lastName = payload.lastName?.trim();
    const email = payload.email?.trim().toLowerCase();
    const panNumber = payload.panNumber?.trim().toUpperCase();

    if (frequency !== 'monthly' && frequency !== 'one-time') {
      throw new BadRequestException('Choose a donation frequency.');
    }

    if (!Number.isInteger(amount) || amount <= 0) {
      throw new BadRequestException('Enter a valid donation amount.');
    }

    if (!designation) {
      throw new BadRequestException('Choose where to direct your donation.');
    }

    if (!firstName || !lastName) {
      throw new BadRequestException('First name and last name are required.');
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new BadRequestException('Enter a valid email address.');
    }

    if (!PAN_REGEX.test(panNumber)) {
      throw new BadRequestException('Enter a valid PAN number.');
    }

    return {
      frequency,
      amount,
      designation,
      firstName,
      lastName,
      email,
      panNumber,
    };
  }
}
