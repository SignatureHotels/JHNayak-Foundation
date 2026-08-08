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
