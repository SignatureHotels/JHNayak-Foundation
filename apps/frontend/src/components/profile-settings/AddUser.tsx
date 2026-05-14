import React, { useState, useEffect, useRef } from 'react';
import type {
    AdminAddUserResponse,
    AdminPatchUserRequest,
    AdminPatchUserResponse,
} from '@ef-workspace/shared-utility';
import { useAdminAddUser, useUsers, useUpdateUser, useAdminDeleteUser, useAvailableMarkets } from '../../api-hooks/users';
import { Box, Typography, Button, IconButton, Alert, Snackbar, MenuItem, Select, CircularProgress, Autocomplete, TextField, Chip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import Icon from '@mdi/react';
import { mdiAccountPlus, mdiAccount, mdiEmail, mdiLockOutline, mdiEye, mdiEyeOff, mdiAccountEdit } from '@mdi/js';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import { themeColors } from '../../theme/palette';

interface AddUserProps {
    editingUserId?: number | null;
    onCancelEdit?: () => void;
    isModal?: boolean;
}

const AXIOS_GENERIC_STATUS = /^Request failed with status code \d{3}$/i;

/** Strong one-time style password (mixed case, digits, symbols) for new accounts. */
function generateTemporaryPassword(length = 16): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const digits = '0123456789';
    const symbols = '|()%!@#$^&*_+-=[]{};:,.?<>~';
    const all = uppercase + lowercase + digits + symbols;
    const cryptoObj = globalThis.crypto;
    const pick = (chars: string) => {
        const buf = new Uint32Array(1);
        cryptoObj.getRandomValues(buf);
        return chars[buf[0] % chars.length];
    };
    const required = [pick(uppercase), pick(lowercase), pick(digits), pick(symbols)];
    const rest = Array.from({ length: Math.max(0, length - 4) }, () => pick(all));
    const arr = [...required, ...rest];
    for (let i = arr.length - 1; i > 0; i--) {
        const buf = new Uint32Array(1);
        cryptoObj.getRandomValues(buf);
        const j = buf[0] % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
}

/** Prefer server message; never surface raw Axios status text as the only copy. */
const getUsersApiErrorMessage = (error: unknown): string => {
    if (error && typeof error === 'object' && 'response' in error) {
        const response = (error as { response?: { status?: number; data?: unknown } }).response;
        const status = response?.status;
        const data = response?.data as
            | { message?: string | string[]; error?: string }
            | undefined;

        if (data) {
            const msg = data.message;
            if (typeof msg === 'string' && msg.trim()) return msg.trim();
            if (Array.isArray(msg) && msg.length > 0) {
                const joined = msg.filter((m) => typeof m === 'string').join(' ');
                if (joined.trim()) return joined.trim();
            }
            if (typeof data.error === 'string' && data.error.trim()) {
                return data.error.trim();
            }
        }

        if (status === 400) {
            return 'Invalid or incomplete information. Please review the form and try again.';
        }
        if (status === 403) {
            return 'You do not have permission to perform this action.';
        }
        if (status === 404) {
            return 'The requested resource was not found.';
        }
        if (status === 409) {
            return 'This could not be completed (for example, that email may already be in use).';
        }
        if (status !== undefined && status >= 500) {
            return 'Something went wrong on our side. Please try again later.';
        }
    }

    if (error instanceof Error) {
        if (AXIOS_GENERIC_STATUS.test(error.message)) {
            return 'The request could not be completed. Please check your input and try again.';
        }
        return error.message;
    }
    return 'Something went wrong. Please try again.';
};

const AddUser: React.FC<AddUserProps> = ({ editingUserId, onCancelEdit, isModal }) => {
    const styles = useProfileSettingsStyles();
    const [mode, setMode] = useState<'add' | 'edit'>('add');
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('admin');
    const [password, setPassword] = useState(() => generateTemporaryPassword());
    const [showPassword, setShowPassword] = useState(true);
    const [selectedMarkets, setSelectedMarkets] = useState<string[]>(['Global']);
    const [marketInputValue, setMarketInputValue] = useState('');

    const editSnapshotRef = useRef<{
        firstName: string;
        lastName: string;
        email: string;
        role: string;
        marketsKey: string;
    } | null>(null);

    const { data: availableMarketsData } = useAvailableMarkets();
    const availableMarkets = availableMarketsData?.markets || [];

    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error';
    }>({ open: false, message: '', severity: 'success' });

    const showSnackbar = (message: string, severity: 'success' | 'error') => {
        setSnackbar({ open: true, message, severity });
    };

    const closeSnackbar = () => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    };

    const addUserMutation = useAdminAddUser();
    const updateUserMutation = useUpdateUser();
    const deleteUserMutation = useAdminDeleteUser();
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const { data: usersData } = useUsers();

    useEffect(() => {
        if (editingUserId) {
            setMode('edit');
            setSelectedUserId(editingUserId);
        } else {
            setMode('add');
            setSelectedUserId(null);
        }
    }, [editingUserId]);

    useEffect(() => {
        if (selectedUserId && mode === 'edit') {
            const allUsers = usersData?.users || [];
            const user = allUsers.find((u) => u.user_id === selectedUserId);
            if (user) {
                setFirstName(user.first_name || '');
                setLastName(user.last_name || '');
                setEmail(user.email || '');
                setRole(user.role || 'admin');
                setPassword(''); // Don't show hashed password, leave empty for no change

                const rawMarkets = user.market_name
                    ? user.market_name.split(',').map((m) => m.trim()).filter((m) => !!m)
                    : [];
                const userRole = (user.role || 'admin').trim().toLowerCase();
                let normalizedMarkets: string[];
                if (userRole === 'admin') {
                    normalizedMarkets = ['Global'];
                } else if (userRole === 'country head') {
                    normalizedMarkets = rawMarkets.filter((m) => m !== 'Global');
                    if (normalizedMarkets.length === 0) {
                        const first = availableMarkets.find((m) => m !== 'Global');
                        normalizedMarkets = first ? [first] : [];
                    }
                } else {
                    normalizedMarkets =
                        rawMarkets.length > 0 ? rawMarkets : ['Global'];
                }
                setSelectedMarkets(normalizedMarkets);
                editSnapshotRef.current = {
                    firstName: user.first_name || '',
                    lastName: user.last_name || '',
                    email: user.email || '',
                    role: user.role || 'admin',
                    marketsKey: [...normalizedMarkets]
                        .sort((a, b) => a.localeCompare(b))
                        .join('\u0001'),
                };
            } else {
                editSnapshotRef.current = null;
            }
        } else if (mode === 'add') {
            editSnapshotRef.current = null;
            resetForm();
        }
    }, [selectedUserId, mode, usersData, availableMarkets]);

    const resetForm = () => {
        setFirstName('');
        setLastName('');
        setEmail('');
        setRole('admin');
        setPassword(generateTemporaryPassword());
        setSelectedUserId(null);
        setSelectedMarkets(['Global']);
        editSnapshotRef.current = null;
    };

    const handleAction = () => {
        if (!firstName || !lastName || !email || (mode === 'add' && !password)) {
            showSnackbar('All fields are required.', 'error');
            return;
        }

        const allowedDomains = [
            'equitiesfirst.com',
            'buysideresearch.net',
            'bernailab.com',
        ];
        const domain = email.split('@')[1];

        if (!domain || !allowedDomains.includes(domain.toLowerCase())) {
            showSnackbar(
                'Email domain not allowed. Access is restricted to approved domains.',
                'error'
            );
            return;
        }

        if (mode === 'add' && password.length < 8) {
            showSnackbar('Password must be at least 8 characters.', 'error');
            return;
        }
        if (mode === 'edit' && password.length > 0 && password.length < 8) {
            showSnackbar('New password must be at least 8 characters.', 'error');
            return;
        }

        const marketsPayload = selectedMarkets
            .map((m) => m.trim())
            .filter(Boolean);
        const r = role.trim().toLowerCase();
        if (r === 'admin') {
            if (!(marketsPayload.length === 1 && marketsPayload[0] === 'Global')) {
                showSnackbar('Admin users must be assigned Global only.', 'error');
                return;
            }
        } else if (r === 'country head') {
            if (marketsPayload.includes('Global')) {
                showSnackbar(
                    'Country Head cannot be assigned Global. Choose one or more specific markets.',
                    'error'
                );
                return;
            }
            if (marketsPayload.length === 0) {
                showSnackbar('Country Head requires at least one market.', 'error');
                return;
            }
        }

        const userData = { firstName, lastName, email, role, password, marketNames: marketsPayload };
        if (mode === 'edit') {
            if (!selectedUserId) return;
            const snap = editSnapshotRef.current;
            if (!snap) {
                showSnackbar('User data is not ready yet. Please try again.', 'error');
                return;
            }

            const delta: AdminPatchUserRequest = {};
            if (firstName !== snap.firstName) delta.firstName = firstName;
            if (lastName !== snap.lastName) delta.lastName = lastName;
            if (email !== snap.email) delta.email = email;
            if (role !== snap.role) delta.role = role;
            const marketsKey = [...selectedMarkets]
                .map((m) => m.trim())
                .filter(Boolean)
                .sort((a, b) => a.localeCompare(b))
                .join('\u0001');
            if (marketsKey !== snap.marketsKey) {
                delta.marketNames = marketsPayload;
            }
            if (password) {
                delta.password = password;
            }

            if (Object.keys(delta).length === 0) {
                showSnackbar('No changes to save.', 'success');
                return;
            }

            updateUserMutation.mutate(
                { userId: selectedUserId, userData: delta },
                {
                    onSuccess: (data: AdminPatchUserResponse) => {
                        showSnackbar(data.message || 'User updated successfully.', 'success');
                        if (isModal && onCancelEdit) {
                            setTimeout(() => {
                                onCancelEdit();
                            }, 1000);
                        }
                    },
                    onError: (error: unknown) => {
                        showSnackbar(getUsersApiErrorMessage(error), 'error');
                    }
                }
            );
        } else {
            addUserMutation.mutate(
                userData,
                {
                    onSuccess: (data: AdminAddUserResponse) => {
                        showSnackbar(data.message || 'User created successfully.', 'success');
                        resetForm();
                    },
                    onError: (error: unknown) => {
                        showSnackbar(getUsersApiErrorMessage(error), 'error');
                    }
                }
            );
        }
    };

    const toggleMode = () => {
        setMode(prev => prev === 'add' ? 'edit' : 'add');
        resetForm();
    };

    const handleDeleteUser = () => {
        if (!selectedUserId) return;
        deleteUserMutation.mutate(selectedUserId, {
            onSuccess: (data: any) => {
                if (data.success) {
                    setOpenDeleteDialog(false);
                    resetForm();
                }
            }
        });
    };

    return (
        <Box sx={isModal ? { p: 3, outline: 'none' } : styles.sectionCard}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon path={mode === 'add' ? mdiAccountPlus : mdiAccountEdit} size={1} color="white" />
                    <Typography variant="h6" sx={styles.sectionTitle}>
                        {mode === 'add' ? 'Add New User' : 'Edit Existing User'}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {mode === 'edit' && (
                        <Button
                            size="small"
                            onClick={onCancelEdit || toggleMode}
                            sx={{
                                color: themeColors.primaryButtonBackground,
                                border: `1px solid ${themeColors.primaryButtonBackground}`,
                                textTransform: 'none',
                                fontSize: '12px',
                                px: 2,
                                '&:hover': { background: 'rgba(45, 202, 255, 0.1)' }
                            }}
                        >
                            Cancel Edit
                        </Button>
                    )}
                </Box>
            </Box>
            <Typography variant="body2" sx={styles.sectionSubtitle}>
                {mode === 'add'
                    ? 'Manually create a new user account. They will receive an email with these credentials.'
                    : 'Modify an existing user account. Password field is optional in edit mode.'}
            </Typography>

            <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* User selection dropdown removed as we now use the ListOfUsers table */}

                <Box sx={styles.formGrid}>
                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>First Name</Typography>
                        <Box sx={styles.inputField}>
                            <Icon path={mdiAccount} size={0.8} color="#99A1AF" />
                            <input
                                type="text"
                                placeholder="First Name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                        </Box>
                    </Box>

                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>Last Name</Typography>
                        <Box sx={styles.inputField}>
                            <Icon path={mdiAccount} size={0.8} color="#99A1AF" />
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </Box>
                    </Box>

                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>Email Address</Typography>
                        <Box sx={styles.inputField}>
                            <Icon path={mdiEmail} size={0.8} color="#99A1AF" />
                            <input
                                type="email"
                                placeholder="email@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </Box>
                    </Box>

                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>
                            {mode === 'add' ? 'Initial Password' : 'Change Password (Leave blank to keep same)'}
                        </Typography>
                        <Box sx={styles.inputField}>
                            <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder={mode === 'add' ? "Password" : "New Password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <IconButton onClick={() => setShowPassword(!showPassword)} size="small" sx={{ p: 0.5 }}>
                                <Icon path={showPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                            </IconButton>
                        </Box>
                    </Box>

                    <Box sx={styles.inputGroup}>
                        <Typography variant="caption" sx={styles.inputLabel}>User Role</Typography>
                        <Select
                            value={role}
                            onChange={(e) => {
                                const nextRole = e.target.value as string;
                                setRole(nextRole);
                                if (nextRole === 'admin') {
                                    setSelectedMarkets(['Global']);
                                } else if (nextRole === 'country head') {
                                    setSelectedMarkets((prev) => {
                                        const noGlobal = prev.filter((m) => m !== 'Global');
                                        if (noGlobal.length > 0) return noGlobal;
                                        const first = availableMarkets.find((m) => m !== 'Global');
                                        return first ? [first] : [];
                                    });
                                }
                            }}
                            sx={{
                                backgroundColor: themeColors.black,
                                color: themeColors.white,
                                border: `1px solid ${themeColors.grey3}`,
                                '.MuiSelect-select': {
                                    padding: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                },
                                '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                                '.MuiSvgIcon-root': { color: themeColors.grey3 }
                            }}
                            renderValue={(selected) => (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Icon path={mdiAccount} size={0.8} color="#99A1AF" />
                                    {selected === 'admin' ? 'Admin' : 'Country Head'}
                                </Box>
                            )}
                        >
                            <MenuItem value="admin">Admin</MenuItem>
                            <MenuItem value="country head">Country Head</MenuItem>
                        </Select>
                    </Box>

                    {(mode === 'add' || isModal) && (
                        <Box sx={{ ...styles.inputGroup, gridColumn: 'span 2' }}>
                            <Typography variant="caption" sx={styles.inputLabel}>Assign Markets</Typography>
                            <Autocomplete
                                multiple
                                options={availableMarkets}
                                value={selectedMarkets}
                                getOptionDisabled={(option) => {
                                    if (role === 'admin') return option !== 'Global';
                                    if (role === 'country head') return option === 'Global';
                                    return false;
                                }}
                                onChange={(_event, newValue) => {
                                    if (role === 'admin') {
                                        const onlyGlobal =
                                            newValue.length === 1 && newValue[0] === 'Global';
                                        if (onlyGlobal) {
                                            setSelectedMarkets(['Global']);
                                            return;
                                        }
                                        setRole('country head');
                                        if (newValue.includes('Global')) {
                                            setSelectedMarkets(['Global']);
                                        } else {
                                            const filtered = newValue
                                                .filter((m) => m !== 'Global')
                                                .map((m) => m.trim())
                                                .filter(Boolean);
                                            if (filtered.length > 0) {
                                                setSelectedMarkets(filtered);
                                            } else {
                                                const fallback = availableMarkets.find(
                                                    (m) => m !== 'Global'
                                                );
                                                setSelectedMarkets(fallback ? [fallback] : []);
                                            }
                                        }
                                        return;
                                    }
                                    // Country Head: never assign Global; one or more specific markets only.
                                    setSelectedMarkets(
                                        newValue
                                            .filter((m) => m !== 'Global')
                                            .map((m) => m.trim())
                                            .filter(Boolean)
                                    );
                                }}
                                inputValue={marketInputValue}
                                onInputChange={(event, newInputValue) => setMarketInputValue(newInputValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search markets..."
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
                                renderTags={(tagValue, getTagProps) =>
                                    tagValue.map((option, index) => (
                                        <Chip
                                            label={option}
                                            {...getTagProps({ index })}
                                            sx={{
                                                backgroundColor: 'rgba(45, 202, 255, 0.1)',
                                                color: themeColors.primaryButtonText,
                                                border: `1px solid ${themeColors.primaryButtonBackground}`,
                                                '& .MuiChip-deleteIcon': {
                                                    color: themeColors.primaryButtonText,
                                                }
                                            }}
                                        />
                                    ))
                                }
                                sx={{
                                    '& .MuiAutocomplete-popupIndicator': { color: themeColors.white },
                                    '& .MuiAutocomplete-clearIndicator': { color: themeColors.white }
                                }}
                            />
                            <Typography variant="caption" sx={{ color: themeColors.grey3, mt: 1, display: 'block' }}>
                                {role === 'admin'
                                    ? 'Admin accounts always have Global access (all markets).'
                                    : 'Country Head: pick one or more specific markets. Global is not available for this role.'}
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>

            <Button
                variant="contained"
                sx={styles.updateButton}
                onClick={handleAction}
                disabled={addUserMutation.isPending || updateUserMutation.isPending}
            >
                {addUserMutation.isPending || updateUserMutation.isPending ? (
                    <CircularProgress size={20} color="inherit" />
                ) : mode === 'add' ? 'Create User Account' : 'Update User Details'}
            </Button>

            {/* Delete Button moved to header */}

            <Dialog
                open={openDeleteDialog}
                onClose={() => !deleteUserMutation.isPending && setOpenDeleteDialog(false)}
                PaperProps={{ sx: styles.dialogPaper }}
            >
                <DialogTitle sx={styles.dialogTitle}>Delete User Account</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={styles.dialogContentText}>
                        Are you sure you want to delete this user? This action will:
                        <br />• Permanently remove the user account
                        <br />• Delete all associated portfolios
                        <br />• Revoke all market assignments
                        <br />
                        <br />
                        This action <strong>cannot be undone</strong>. An automated deactivation email will be sent to the user.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={styles.dialogActions}>
                    <Button
                        onClick={() => setOpenDeleteDialog(false)}
                        sx={styles.cancelButton}
                        disabled={deleteUserMutation.isPending}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteUser}
                        sx={styles.confirmButton}
                        disabled={deleteUserMutation.isPending}
                    >
                        {deleteUserMutation.isPending ? 'Deleting...' : 'Delete Permanently'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={closeSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={closeSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AddUser;
