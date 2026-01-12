import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    ResetPasswordRequest,
    AuthResponse,
    SignupInitRequest,
    SignupCompleteRequest
} from '@ef-workspace/shared-utility';
import { useApiClient } from '../../providers/ApiClientProvider';

export const useSignupInit = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: SignupInitRequest) => {
            const response = await apiClient.post('/auth/signup-init', data);
            return response.data;
        },
    });
};

export const useSignupComplete = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: SignupCompleteRequest) => {
            const response = await apiClient.post('/auth/signup-complete', data);
            return response.data;
        },
    });
};

export const useLogin = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: LoginRequest) => {
            const response = await apiClient.post<LoginResponse>('/auth/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            // Invalidate profile query to ensure fresh fetch
            queryClient.invalidateQueries({ queryKey: ['profile'] });
            // Pre-seed if data is available, otherwise let invalidation handle it
            if (data.user) {
                queryClient.setQueryData(['profile'], data.user);
            }
        }
    });
};

// ... (other exports)

// ... existing code ...

export const useForgotPassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: ForgotPasswordRequest) => {
            const response = await apiClient.post<AuthResponse>('/auth/forgot-password', data);
            return response.data;
        },
    });
};

export const useResetPassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: ResetPasswordRequest) => {
            const response = await apiClient.post<AuthResponse>('/auth/reset-password', data);
            return response.data;
        },
    });
};

export const useLogout = () => {
    const queryClient = useQueryClient();
    return () => {
        localStorage.removeItem('token');
        // Clear all queries to prevent stale data
        queryClient.clear();
    };
};

export const useProfile = () => {
    const apiClient = useApiClient();
    return useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const response = await apiClient.get('/auth/profile');
            return response.data;
        },
        retry: false,
    });
};

export const useChangePassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const response = await apiClient.post('/auth/change-password', data);
            return response.data;
        },
    });
};
