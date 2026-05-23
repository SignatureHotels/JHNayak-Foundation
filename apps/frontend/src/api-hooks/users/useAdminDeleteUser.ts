import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useToast } from '../../providers/ToastProvider';
import { adminDeleteUser } from '../../api/users/users';
import { USERS_QUERY_KEYS } from '../../api/users';

export const useAdminDeleteUser = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    return useMutation({
        mutationFn: async (userId: number) => {
            if (!apiClient) {
                throw new Error('API client cannot be empty');
            }
            return adminDeleteUser(apiClient, userId);
        },
        onSuccess: (data) => {
            if (data.success) {
                showToast(data.message || 'User deleted successfully', 'success');
                queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
            } else {
                showToast(data.message || 'Failed to delete user', 'error');
            }
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || error.message || 'An error occurred while deleting user';
            showToast(message, 'error');
        },
    });
};
