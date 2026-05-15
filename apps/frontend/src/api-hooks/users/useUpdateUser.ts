import { useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  AdminPatchUserRequest,
  AdminPatchUserResponse,
} from '@ef-workspace/shared-utility';
import api from '../../utils/api-client';
import { USERS_QUERY_KEYS } from '../../api/users';

export const useUpdateUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            userId,
            userData,
        }: {
            userId: number;
            userData: AdminPatchUserRequest;
        }): Promise<AdminPatchUserResponse> => {
            const response = await api.patch<AdminPatchUserResponse>(
                `/users/${userId}`,
                userData
            );
            return response.data;
        },
        onSuccess: (_, { userId, userData }) => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
            if (Array.isArray(userData.marketNames)) {
                queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.user_markets(userId) });
                queryClient.invalidateQueries({ queryKey: ['market-summary'] });
            }
        },
    });
};
