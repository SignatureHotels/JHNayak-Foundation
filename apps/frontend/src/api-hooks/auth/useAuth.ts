import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LoginResponse,
    LogoutResponse,
    ResetPasswordRequest,
    AuthResponse,
    SignupInitRequest,
    SignupCompleteRequest,
    User,
} from '@ef-workspace/shared-utility';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useAuthState } from '../../providers/AuthProvider';
import { clearAccessToken } from '../../utils/auth-storage';
import { emitAuthLogout } from '../../utils/auth-events';
import type { AuthAwareRequestConfig } from '../../utils/api-client';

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
    const { setAuthenticatedToken } = useAuthState();
    return useMutation({
        mutationFn: async (data: LoginRequest) => {
            const response = await apiClient.post<LoginResponse>('/auth/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            setAuthenticatedToken(data.access_token);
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
    const apiClient = useApiClient();
    const queryClient = useQueryClient();
    return async () => {
        try {
            await apiClient.post<LogoutResponse>(
                '/auth/logout',
                undefined,
                { _skipAuthRefresh: true } as AuthAwareRequestConfig
            );
        } finally {
            clearAccessToken();
            queryClient.clear();
            emitAuthLogout({ reason: 'manual' });
        }
    };
};

export const useProfile = () => {
    const apiClient = useApiClient();
    const { isAuthenticated } = useAuthState();
    return useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const response = await apiClient.get<User>('/auth/profile');
            return response.data;
        },
        enabled: isAuthenticated,
        retry: false,
    });
};

export const useChangePassword = () => {
    const apiClient = useApiClient();
    return useMutation({
        mutationFn: async (data: ChangePasswordRequest) => {
            const response = await apiClient.post('/auth/change-password', data);
            return response.data;
        },
    });
};
