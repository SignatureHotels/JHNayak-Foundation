import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../utils/api-client';
import { USERS_QUERY_KEYS } from '../../api/users';

export const useUpdateUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, userData }: { userId: number; userData: any }) => {
            const response = await api.put(`/users/${userId}`, userData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
        },
    });
};
