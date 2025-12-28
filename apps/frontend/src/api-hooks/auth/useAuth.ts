import { useMutation, useQuery } from '@tanstack/react-query';
import {
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    ResetPasswordRequest,
    SignupRequest,
    SignupResponse,
    AuthResponse
} from '@ef-workspace/shared-utility';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useSignup = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: SignupRequest) => {
            const response = await apiClient.post<SignupResponse>('/api/auth/signup', data);
            return response.data;
        },
    });
};

export const useLogin = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: LoginRequest) => {
            const response = await apiClient.post<LoginResponse>('/api/auth/login', data);
            return response.data;
        },
    });
};

export const useForgotPassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: ForgotPasswordRequest) => {
            const response = await apiClient.post<AuthResponse>('/api/auth/forgot-password', data);
            return response.data;
        },
    });
};

export const useResetPassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: ResetPasswordRequest) => {
            const response = await apiClient.post<AuthResponse>('/api/auth/reset-password', data);
            return response.data;
        },
    });
};

export const useLogout = () => {
    return () => {
        localStorage.removeItem('token');
        // Add any other cleanup logic here
    };
};

export const useProfile = () => {
    const apiClient = useApiClient();
    return useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const response = await apiClient.get('/api/auth/profile');
            return response.data;
        },
        retry: false,
    });
};

export const useChangePassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const response = await apiClient.post('/api/auth/change-password', data);
            return response.data;
        },
    });
};
