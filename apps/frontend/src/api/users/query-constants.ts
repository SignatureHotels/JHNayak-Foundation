export const USERS_QUERY_KEYS = {
    all_users: () => ['all_users'] as const,
    user_markets: (userId: number) => ['user_markets', userId] as const,
};
