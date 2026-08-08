export type CreateContactMessageRequest = {
  fullName: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactMessageResponse = {
  id: number;
  status: 'received';
  message: string;
};
