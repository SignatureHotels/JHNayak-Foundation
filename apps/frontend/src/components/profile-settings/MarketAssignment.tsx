import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Autocomplete, TextField, Chip, MenuItem, Select, CircularProgress, Button, Snackbar, Alert } from '@mui/material';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import { useUsers, useUserMarkets, useUpdateUserMarkets, useAvailableMarkets } from '../../api-hooks/users';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { User } from '@ef-workspace/shared-utility';
import Icon from '@mdi/react';
import { mdiAccountCog, mdiCheck, mdiClose } from '@mdi/js';
import { themeColors } from '../../theme/palette';

const MarketAssignment = () => {
    const styles = useProfileSettingsStyles();
    const { data: currentUser } = useProfile();
    const { data: usersData, isLoading: isLoadingUsers } = useUsers();

    // Convert users list to options, filtering out only the logged-in user
    const users = (usersData?.users || []).filter(user => user.user_id !== currentUser?.user_id);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    const selectedUser = useMemo(
        () => users.find((u) => u.user_id === selectedUserId) ?? null,
        [users, selectedUserId]
    );
    const targetIsAdmin = selectedUser?.role?.trim().toLowerCase() === 'admin';
    const targetIsCountryHead = selectedUser?.role?.trim().toLowerCase() === 'country head';

    const [inputValue, setInputValue] = useState('');
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success'
    });

    const { data: availableMarketsData } = useAvailableMarkets();
    const availableMarkets = availableMarketsData?.markets || [];

    const { data: userMarketsData, isLoading: isLoadingMarkets } = useUserMarkets(selectedUserId);

    const updateMarketsMutation = useUpdateUserMarkets();

    // Local state for pending changes
    const [pendingMarkets, setPendingMarkets] = useState<string[]>([]);

    // Initialize/reset pending markets when user selection or saved data changes
    useEffect(() => {
        if (!selectedUserId) return;

        if (userMarketsData?.markets && userMarketsData.markets.length > 0) {
            if (targetIsAdmin) {
                setPendingMarkets(['Global']);
            } else if (targetIsCountryHead) {
                const filtered = userMarketsData.markets.filter((m) => m !== 'Global');
                if (filtered.length > 0) {
                    setPendingMarkets(filtered);
                } else {
                    const first = availableMarkets.find((m) => m !== 'Global');
                    setPendingMarkets(first ? [first] : []);
                }
            } else {
                setPendingMarkets(userMarketsData.markets);
            }
        } else if (targetIsAdmin) {
            setPendingMarkets(['Global']);
        } else {
            const first = availableMarkets.find((m) => m !== 'Global');
            setPendingMarkets(first ? [first] : []);
        }
    }, [
        userMarketsData,
        selectedUserId,
        targetIsAdmin,
        targetIsCountryHead,
        availableMarkets,
    ]);

    const handleAssign = (event: any, newValue: string | null) => {
        if (!newValue || !selectedUserId) return;

        if (targetIsAdmin) {
            if (newValue === 'Global') {
                setPendingMarkets(['Global']);
            }
            setInputValue('');
            return;
        }

        if (targetIsCountryHead && newValue === 'Global') {
            setInputValue('');
            return;
        }

        let updatedMarkets = [...pendingMarkets];

        if (newValue === 'Global') {
            updatedMarkets = ['Global'];
        } else {
            updatedMarkets = updatedMarkets.filter((m) => m !== 'Global');
            if (!updatedMarkets.includes(newValue)) {
                updatedMarkets.push(newValue);
            }
        }

        setPendingMarkets(updatedMarkets);
        setInputValue('');
    };

    const handleRevoke = (marketName: string) => {
        setPendingMarkets((prev) => {
            const updated = prev.filter((m) => m !== marketName);
            if (targetIsAdmin) {
                return updated.length === 0 ? ['Global'] : updated;
            }
            return updated;
        });
    };

    const handleSave = () => {
        if (selectedUserId) {
            updateMarketsMutation.mutate({
                userId: selectedUserId,
                marketNames: pendingMarkets
            }, {
                onSuccess: () => {
                    setSnackbar({
                        open: true,
                        message: 'Market assignments saved successfully!',
                        severity: 'success'
                    });
                },
                onError: (error: any) => {
                    setSnackbar({
                        open: true,
                        message: error?.response?.data?.message || 'Failed to save changes',
                        severity: 'error'
                    });
                }
            });
        }
    };

    const handleDiscard = () => {
        if (userMarketsData?.markets && userMarketsData.markets.length > 0) {
            if (targetIsAdmin) {
                setPendingMarkets(['Global']);
            } else if (targetIsCountryHead) {
                const filtered = userMarketsData.markets.filter((m) => m !== 'Global');
                if (filtered.length > 0) {
                    setPendingMarkets(filtered);
                } else {
                    const first = availableMarkets.find((m) => m !== 'Global');
                    setPendingMarkets(first ? [first] : []);
                }
            } else {
                setPendingMarkets(userMarketsData.markets);
            }
        } else if (targetIsAdmin) {
            setPendingMarkets(['Global']);
        } else {
            const first = availableMarkets.find((m) => m !== 'Global');
            setPendingMarkets(first ? [first] : []);
        }
    };

    const pendingMarketsInvalid =
        !!selectedUserId &&
        (targetIsAdmin
            ? !(pendingMarkets.length === 1 && pendingMarkets[0] === 'Global')
            : targetIsCountryHead
                ? pendingMarkets.length === 0 || pendingMarkets.includes('Global')
                : false);

    const hasChanges = (() => {
        if (isLoadingMarkets) return false;

        const current = [...pendingMarkets].sort();
        const saved = [...(userMarketsData?.markets || (pendingMarkets.length === 1 && pendingMarkets[0] === 'Global' ? ['Global'] : []))].sort();

        return JSON.stringify(current) !== JSON.stringify(saved);
    })();

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <Box sx={styles.sectionCard}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon path={mdiAccountCog} size={1} color={themeColors.white} />
                    <Typography variant="h6" sx={styles.sectionTitle} mb={0}>Market Assignments</Typography>
                </Box>
                {hasChanges && selectedUserId && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={handleDiscard}
                            startIcon={<Icon path={mdiClose} size={0.6} />}
                            sx={{ ...styles.cancelButton, textTransform: 'none', px: 2 }}
                        >
                            Discard
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={handleSave}
                            disabled={
                                updateMarketsMutation.isPending || pendingMarketsInvalid
                            }
                            startIcon={updateMarketsMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <Icon path={mdiCheck} size={0.6} />}
                            sx={{ ...styles.submitButton, textTransform: 'none', px: 3 }}
                        >
                            Save Changes
                        </Button>
                    </Box>
                )}
            </Box>
            <Typography variant="body2" sx={styles.sectionSubtitle}>
                Manage country-specific data access for users. Only administrators can see this.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
                <Box sx={styles.inputGroup}>
                    <Typography variant="caption" sx={styles.inputLabel}>Select User</Typography>
                    <Select
                        value={selectedUserId || ''}
                        onChange={(e) => setSelectedUserId(e.target.value as number)}
                        displayEmpty
                        sx={{
                            backgroundColor: themeColors.black,
                            color: themeColors.white,
                            border: `1px solid ${themeColors.grey3}`,
                            '.MuiSelect-select': { padding: '12px' },
                            '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                            '.MuiSvgIcon-root': { color: themeColors.grey3 }
                        }}
                    >
                        <MenuItem value="" disabled>Select a user</MenuItem>
                        {isLoadingUsers ? (
                            <MenuItem disabled><CircularProgress size={20} /></MenuItem>
                        ) : (
                            users.map((user: User) => (
                                <MenuItem key={user.user_id} value={user.user_id}>
                                    {user.first_name} {user.last_name} ({user.email})
                                </MenuItem>
                            ))
                        )}
                    </Select>
                </Box>

                {selectedUserId && (
                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>Assign New Market</Typography>
                        <Autocomplete
                            options={availableMarkets}
                            getOptionDisabled={(option) => {
                                if (pendingMarkets.includes(option)) return true;
                                if (targetIsAdmin) return option !== 'Global';
                                if (targetIsCountryHead) return option === 'Global';
                                return false;
                            }}
                            onChange={handleAssign}
                            inputValue={inputValue}
                            onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                            value={null}
                            renderOption={(props, option) => (
                                <li {...props}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                        <Typography variant="body2">{option}</Typography>
                                        {pendingMarkets.includes(option) && (
                                            <Typography variant="caption" sx={{ color: themeColors.grey3, fontStyle: 'italic' }}>
                                                Already assigned
                                            </Typography>
                                        )}
                                    </Box>
                                </li>
                            )}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    placeholder="Search market to assign..."
                                    sx={{
                                        backgroundColor: themeColors.black,
                                        border: `1px solid ${themeColors.grey3}`,
                                        borderRadius: 1,
                                        '& .MuiOutlinedInput-root': {
                                            padding: '4px',
                                            color: themeColors.white,
                                            '& fieldset': { border: 'none' },
                                            '& input': { color: themeColors.white }
                                        }
                                    }}
                                />
                            )}
                            sx={{
                                '& .MuiAutocomplete-popupIndicator': { color: themeColors.white },
                                '& .MuiAutocomplete-clearIndicator': { color: themeColors.white }
                            }}
                        />

                        <Typography variant="caption" sx={{ ...styles.inputLabel, mt: 2 }}>Currently Assigned Markets</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                            {isLoadingMarkets ? (
                                <CircularProgress size={20} sx={{ color: themeColors.white }} />
                            ) : pendingMarkets.length === 0 ? (
                                <Typography variant="body2" color="#99A1AF">No markets assigned to this user.</Typography>
                            ) : (
                                pendingMarkets.map((market: string) => {
                                    const isSaved = (userMarketsData?.markets || []).includes(market) ||
                                        (market === 'Global' && (!userMarketsData?.markets || userMarketsData.markets.length === 0));

                                    return (
                                        <Chip
                                            key={market}
                                            label={market}
                                            onDelete={
                                                targetIsAdmin && market === 'Global'
                                                    ? undefined
                                                    : () => handleRevoke(market)
                                            }
                                            sx={{
                                                backgroundColor: isSaved ? 'rgba(15, 237, 190, 0.1)' : 'rgba(45, 202, 255, 0.1)',
                                                color: isSaved ? themeColors.green : themeColors.primaryButtonText,
                                                border: `1px solid ${isSaved ? themeColors.green : themeColors.primaryButtonBackground}`,
                                                '& .MuiChip-deleteIcon': {
                                                    color: isSaved ? themeColors.green : themeColors.primaryButtonText,
                                                    '&:hover': {
                                                        color: themeColors.white
                                                    }
                                                }
                                            }}
                                        />
                                    );
                                })
                            )}
                        </Box>
                        {pendingMarkets.length > 0 && (
                            <Typography variant="caption" sx={{ color: themeColors.grey3, mt: 1, display: 'block' }}>
                                Tip: Click the (X) on a chip and then hit "Save Changes" to remove a market.
                            </Typography>
                        )}
                    </Box>
                )}
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default MarketAssignment;
