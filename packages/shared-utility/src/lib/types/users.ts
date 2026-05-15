import { User } from './auth';

export interface UserMarketMapping {
    user_id: number;
    market_name: string;
    last_updated_date?: string;
}

export interface GetUsersResponse {
    success: boolean;
    users: User[];
}

export interface GetUserMarketsResponse {
    success: boolean;
    markets: string[];
}

export interface AssignMarketRequest {
    marketName: string;
}

export interface GetAvailableMarketsResponse {
    success: boolean;
    markets: string[];
}

/** Admin create user (POST). Mirrors `AdminAddUserDto` on the API. */
export interface AdminAddUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  marketNames: string[];
}

/** Response from `POST /users/admin-add`. */
export interface AdminAddUserResponse {
  success: boolean;
  message: string;
  user: {
    user_id: number;
    email: string;
    role: string;
  };
}

/** Partial admin update (PATCH). Only send fields that changed. */
export interface AdminPatchUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  role?: string;
  marketNames?: string[];
}

/** Response from `PATCH /users/:userId` (including “no effective changes”). */
export interface AdminPatchUserResponse {
  success: boolean;
  message: string;
  user: {
    user_id: number;
    email: string;
    first_name: string | null;
    last_name: string | null;
    role: string;
  };
}
