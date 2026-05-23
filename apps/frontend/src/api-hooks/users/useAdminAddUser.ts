import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AdminAddUserRequest, AdminAddUserResponse } from '@ef-workspace/shared-utility';
import { adminAddUser } from '../../api/users/users';
import { useApiClient } from '../../providers/ApiClientProvider';
import { USERS_QUERY_KEYS } from '../../api/users';

export const useAdminAddUser = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (
            userData: AdminAddUserRequest
        ): Promise<AdminAddUserResponse> => {
            if (!apiClient) {
                throw new Error('API client cannot be empty');
            }
            return adminAddUser(apiClient, userData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
        },
    });
};
