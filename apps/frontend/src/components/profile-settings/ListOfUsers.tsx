import React from 'react';
import { Box, Typography, IconButton, Tooltip, CircularProgress } from '@mui/material';
import Icon from '@mdi/react';
import { mdiAccountEdit, mdiDeleteOutline, mdiAccountGroup, mdiMagnify } from '@mdi/js';
import { useState, useMemo } from 'react';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import { useUsers } from '../../api-hooks/users';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { User } from '@ef-workspace/shared-utility';

interface ListOfUsersProps {
    onEdit: (userId: number) => void;
    onDelete: (userId: number) => void;
}

const ListOfUsers: React.FC<ListOfUsersProps> = ({ onEdit, onDelete }) => {
    const styles = useProfileSettingsStyles();
    const { data: currentUser } = useProfile();
    const { data: usersData, isLoading, isError, error } = useUsers();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredUsers = useMemo(() => {
        let users = usersData?.users || [];

        // Filter out current user
        if (currentUser?.user_id) {
            users = users.filter(u => u.user_id !== currentUser.user_id);
        }

        if (!searchQuery) return users;

        const query = searchQuery.toLowerCase();
        return users.filter((user: User) => {
            const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase();
            const email = (user.email || '').toLowerCase();
            const role = (user.role || '').toLowerCase();

            return fullName.includes(query) || email.includes(query) || role.includes(query);
        });
    }, [usersData, searchQuery, currentUser]);

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={30} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={styles.sectionCard}>
                <Typography color="error">
                    Error loading users: {(error as any)?.response?.data?.message || 'Unauthorized'}
                </Typography>
            </Box>
        );
    }

    const formatMarkets = (marketString: string | undefined) => {
        if (!marketString) return ['Global'];
        return marketString.split(',').map(m => m.trim()).filter(m => !!m);
    };

    return (
        <Box sx={styles.sectionCard}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon path={mdiAccountGroup} size={1} color="white" />
                    <Typography variant="h6" sx={styles.sectionTitle}>List of Users</Typography>
                </Box>

                <Box sx={styles.searchContainer}>
                    <Icon path={mdiMagnify} size={0.7} color="#99A1AF" />
                    <input
                        type="text"
                        placeholder="Search by name, email or role..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={styles.searchInput as any}
                    />
                </Box>
            </Box>

            <Box sx={styles.userTableContainer}>
                <Box
                    component="table"
                    sx={styles.userTable}
                >
                    <thead>
                        <tr>
                            <th style={{ width: '25%' }}>Full Name</th>
                            <th style={{ width: '30%' }}>Email</th>
                            <th style={{ width: '15%' }}>Role</th>
                            <th style={{ width: '20%' }}>Assigned Markets</th>
                            <th style={{ textAlign: 'right', width: '10%' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ textAlign: 'center', padding: '32px 0', color: '#99A1AF' }}>
                                    No users found matching "{searchQuery}"
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((user: User) => (
                                <tr key={user.user_id}>
                                    <td>{`${user.first_name || ''} ${user.last_name || ''}`}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <Box
                                            sx={{
                                                ...styles.roleChip,
                                                ...(user.role?.toLowerCase().includes('admin')
                                                    ? styles.adminChip
                                                    : styles.userChip),
                                            }}
                                        >
                                            {user.role}
                                        </Box>
                                    </td>
                                    <td>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {formatMarkets(user.market_name).map((market, idx) => (
                                                <Box key={idx} sx={styles.marketChip}>
                                                    {market}
                                                </Box>
                                            ))}
                                        </Box>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <Tooltip title="Edit User">
                                            <IconButton
                                                sx={styles.actionIconButton}
                                                onClick={() => onEdit(user.user_id)}
                                            >
                                                <Icon path={mdiAccountEdit} size={0.8} color="#2DCAFF" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete User">
                                            <IconButton
                                                sx={styles.actionIconButton}
                                                onClick={() => onDelete(user.user_id)}
                                            >
                                                <Icon path={mdiDeleteOutline} size={0.8} color="#FF5252" />
                                            </IconButton>
                                        </Tooltip>
                                    </td>
                                </tr>
                            )))}
                    </tbody>
                </Box>
            </Box>
        </Box>
    );
};

export default ListOfUsers;
