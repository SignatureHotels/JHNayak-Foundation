export type DonationFrequency = 'monthly' | 'one-time';

export type CreateDonationRequest = {
  frequency: DonationFrequency;
  amount: number;
  designation: string;
  firstName: string;
  lastName: string;
  email: string;
  panNumber: string;
};

export type DonationResponse = {
  id: number;
  status: 'pending';
  message: string;
};

export type DonationPaymentDetails = {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  ifscCode: string;
  branchName: string;
  upiId: string;
  qrImageUrl: string;
  paymentNote: string;
  updatedAt: string | null;
};

export type UpdateDonationPaymentDetailsRequest = Omit<
  DonationPaymentDetails,
  'updatedAt'
>;
