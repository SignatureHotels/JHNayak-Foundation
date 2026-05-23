export interface User {
  user_id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  created_at?: string;
  market_name?: string;
  markets?: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    user_id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
  };
}

export interface RefreshResponse {
  access_token: string;
}

/** @deprecated Use `SignupInitRequest` + `SignupCompleteRequest` for the two-step API; do not merge into one body. */
export interface SignupRequest {
  first_name: string;
  last_name: string;
  email: string;
  password?: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  user?: {
    user_id: number;
    email: string;
  };
}

export interface SignupInitRequest {
  email: string;
  first_name: string;
  last_name: string;
}

export interface SignupCompleteRequest {
  email: string;
  otp: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
}

export type LogoutResponse = AuthResponse;
