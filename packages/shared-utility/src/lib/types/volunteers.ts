export type CreateVolunteerApplicationRequest = {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  currentCity: string;
  interests: string[];
  skills: string[];
  motivation: string;
};

export type VolunteerApplicationResponse = {
  id: number;
  status: 'submitted';
  message: string;
};
