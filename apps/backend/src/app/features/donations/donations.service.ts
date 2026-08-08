import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  CreateDonationRequest,
  DonationPaymentDetails,
  DonationResponse,
  UpdateDonationPaymentDetailsRequest,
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

  async getPaymentDetails(): Promise<DonationPaymentDetails> {
    const result = await this.queryEngine.executeSql`
      SELECT account_holder_name, bank_name, account_number, account_type,
        ifsc_code, branch_name, upi_id, qr_image_url, payment_note, updated_at
      FROM public.donation_payment_details WHERE id = 1
    `;
    return this.toPaymentDetails(result.rows[0]);
  }

  async updatePaymentDetails(
    payload: UpdateDonationPaymentDetailsRequest
  ): Promise<DonationPaymentDetails> {
    const details = this.normalizePaymentDetails(payload);
    const result = await this.queryEngine.executeSql`
      INSERT INTO public.donation_payment_details (
        id, account_holder_name, bank_name, account_number, account_type,
        ifsc_code, branch_name, upi_id, qr_image_url, payment_note, updated_at
      ) VALUES (
        1, ${details.accountHolderName}, ${details.bankName}, ${details.accountNumber},
        ${details.accountType}, ${details.ifscCode}, ${details.branchName},
        ${details.upiId}, ${details.qrImageUrl}, ${details.paymentNote}, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        account_holder_name = EXCLUDED.account_holder_name,
        bank_name = EXCLUDED.bank_name, account_number = EXCLUDED.account_number,
        account_type = EXCLUDED.account_type, ifsc_code = EXCLUDED.ifsc_code,
        branch_name = EXCLUDED.branch_name, upi_id = EXCLUDED.upi_id,
        qr_image_url = EXCLUDED.qr_image_url, payment_note = EXCLUDED.payment_note,
        updated_at = NOW()
      RETURNING account_holder_name, bank_name, account_number, account_type,
        ifsc_code, branch_name, upi_id, qr_image_url, payment_note, updated_at
    `;
    return this.toPaymentDetails(result.rows[0]);
  }

  private normalizePaymentDetails(payload: UpdateDonationPaymentDetailsRequest) {
    const details = Object.fromEntries(
      Object.entries(payload).map(([key, value]) => [key, value.trim()])
    ) as UpdateDonationPaymentDetailsRequest;
    for (const key of ['accountHolderName', 'bankName', 'accountNumber', 'accountType', 'ifscCode', 'branchName'] as const) {
      if (!details[key]) throw new BadRequestException(`${key} is required.`);
    }
    return details;
  }

  private toPaymentDetails(row: unknown): DonationPaymentDetails {
    const value = row as Record<string, string | Date | null> | undefined;
    if (!value) throw new BadRequestException('Donation payment details are not configured.');
    return {
      accountHolderName: String(value.account_holder_name), bankName: String(value.bank_name),
      accountNumber: String(value.account_number), accountType: String(value.account_type),
      ifscCode: String(value.ifsc_code), branchName: String(value.branch_name),
      upiId: String(value.upi_id ?? ''), qrImageUrl: String(value.qr_image_url ?? ''),
      paymentNote: String(value.payment_note ?? ''),
      updatedAt: value.updated_at instanceof Date ? value.updated_at.toISOString() : value.updated_at ? String(value.updated_at) : null,
    };
  }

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
