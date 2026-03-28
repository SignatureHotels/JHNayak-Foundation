import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminAddUser } from '../../api/users/users';
import { useApiClient } from '../../providers/ApiClientProvider';
import { USERS_QUERY_KEYS } from '../../api/users';

export const useAdminAddUser = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userData: any) => adminAddUser(apiClient, userData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.all_users() });
        },
    });
};
