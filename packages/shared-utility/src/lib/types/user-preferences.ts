export interface UserPreference {
  userId: number;
  pageKey: string;
  preferences: Record<string, unknown>;
  updatedAt?: string;
}

export interface GetUserPreferenceResponse {
  success: boolean;
  preferences: Record<string, unknown>;
}

export interface UpdateUserPreferenceRequest {
  preferences: Record<string, unknown>;
}

export interface UpdateUserPreferenceResponse {
  success: boolean;
  message?: string;
}
