import { AxiosInstance } from 'axios';
import type {
    GetUsersResponse,
    GetUserMarketsResponse,
    AssignMarketRequest,
    AuthResponse,
    GetAvailableMarketsResponse,
    AdminAddUserRequest,
  AdminAddUserResponse,
} from '@ef-workspace/shared-utility';

export const getUsers = async (apiClient: AxiosInstance): Promise<GetUsersResponse> => {
    const response = await apiClient.get<GetUsersResponse>('/users');
    return response.data;
};

export const getAvailableMarkets = async (apiClient: AxiosInstance): Promise<GetAvailableMarketsResponse> => {
    const response = await apiClient.get<GetAvailableMarketsResponse>('/users/available-markets');
    return response.data;
};

export const getUserMarkets = async (apiClient: AxiosInstance, userId: number): Promise<GetUserMarketsResponse> => {
    const response = await apiClient.get<GetUserMarketsResponse>(`/users/${userId}/markets`);
    return response.data;
};

export const updateUserMarkets = async (apiClient: AxiosInstance, userId: number, marketNames: string[]): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/users/${userId}/markets`, { marketNames });
    return response.data;
};

export const assignMarket = async (apiClient: AxiosInstance, userId: number, request: AssignMarketRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>(`/users/${userId}/markets`, request);
    return response.data;
};

export const revokeMarket = async (apiClient: AxiosInstance, userId: number, marketName: string): Promise<AuthResponse> => {
    const response = await apiClient.delete<AuthResponse>(`/users/${userId}/markets/${marketName}`);
    return response.data;
};

export const adminAddUser = async (
  apiClient: AxiosInstance,
  userData: AdminAddUserRequest
): Promise<AdminAddUserResponse> => {
    const response = await apiClient.post<AdminAddUserResponse>(
        '/users/admin-add',
        userData
    );
    return response.data;
};

export const adminDeleteUser = async (apiClient: AxiosInstance, userId: number): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/users/${userId}`);
    return response.data;
};
