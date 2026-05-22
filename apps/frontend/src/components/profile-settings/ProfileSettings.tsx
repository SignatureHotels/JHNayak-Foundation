import { useState, useRef } from 'react';
import { Box, Typography, Button, IconButton, Avatar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Menu, MenuItem } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowLeft, mdiAccount, mdiEmail, mdiLockOutline, mdiLogout, mdiEye, mdiEyeOff, mdiDeleteOutline, mdiChevronDown } from '@mdi/js';
import { useNavigate } from 'react-router';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import CommonContainer from '../common-container/CommonContainer';
import { useLogout, useProfile, useChangePassword } from '../../api-hooks/auth/useAuth';
import MarketAssignment from './MarketAssignment';
import AddUser from './AddUser';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';
import { useDeletePortfolio } from '../../api-hooks/portfolio/useDeletePortfolio';
import DeletePortfolio from './DeletePortfolio';
import { UserPortfolio } from '@ef-workspace/shared-utility';
import ListOfUsers from './ListOfUsers';
import { useAdminDeleteUser } from '../../api-hooks/users';
import Export from './Export';
import type { User } from '@ef-workspace/shared-utility';

const ProfileSettings = () => {
    const styles = useProfileSettingsStyles();
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [portfolioToDelete, setPortfolioToDelete] = useState<UserPortfolio | null>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<number | null>(null);
    const [isDeleteUserModalOpen, setIsDeleteUserModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const openDropdown = Boolean(anchorEl);

    const logout = useLogout();
    const { data: user, isLoading } = useProfile();
    const changePasswordMutation = useChangePassword();
    const { data: portfolios = [] } = useUserPortfolios(user?.user_id || 1);
    const deletePortfolioMutation = useDeletePortfolio();
    const deleteUserMutation = useAdminDeleteUser();

    // New passwords stay controlled; current password is uncontrolled + ref so browsers/password
    // managers can autofill (React controlled value="" fights native autofill).
    const currentPasswordRef = useRef<HTMLInputElement>(null);
    /** WebKit/Safari: brief readOnly on mount helps the saved-password picker appear. */
    const [currentPasswordReadonly, setCurrentPasswordReadonly] = useState(true);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Visibility State
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [forgotPasswordNavBusy, setForgotPasswordNavBusy] = useState(false);

    const handlePasswordUpdate = (e?: React.FormEvent) => {
        e?.preventDefault();
        const currentPassword = currentPasswordRef.current?.value?.trim() ?? '';
        if (newPassword !== confirmPassword) {
            alert("New passwords don't match");
            return;
        }
        if (!currentPassword || !newPassword) {
            alert("Please fill all password fields");
            return;
        }

        changePasswordMutation.mutate(
            { currentPassword, newPassword },
            {
                onSuccess: (data) => {
                    alert('Password updated successfully');
                    if (currentPasswordRef.current) {
                        currentPasswordRef.current.value = '';
                    }
                    setCurrentPasswordReadonly(true);
                    setNewPassword('');
                    setConfirmPassword('');
                    setShowCurrentPassword(false);
                    setShowNewPassword(false);
                    setShowConfirmPassword(false);
                },
                onError: (error: any) => {
                    alert(error?.response?.data?.message || 'Failed to update password');
                }
            }
        );
    };

    const handleLogoutClick = () => {
        setIsLogoutModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsLogoutModalOpen(false);
    };

    const handleConfirmLogout = async () => {
        await logout();
        setIsLogoutModalOpen(false);
        navigate('/login', { replace: true });
    };

    /** Sign out then open login on Forgot password so OTP reset works without the old password. */
    const handleForgotPasswordFromSettings = async () => {
        setForgotPasswordNavBusy(true);
        try {
            await logout();
        } catch {
            // Session is still cleared in useLogout's finally when possible.
        } finally {
            setForgotPasswordNavBusy(false);
            try {
                if (user?.email?.trim()) {
                    sessionStorage.setItem('ef_prefill_login_email', user.email.trim());
                }
            } catch {
                // storage may be unavailable
            }
            navigate('/login?forgot=1', { replace: true });
        }
    };

    const handleDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleDropdownClose = () => {
        setAnchorEl(null);
    };

    const handleDeleteClick = (portfolio: UserPortfolio) => {
        setPortfolioToDelete(portfolio);
        setDeleteModalOpen(true);
        handleDropdownClose();
    };

    const confirmDeletePortfolio = () => {
        if (portfolioToDelete) {
            deletePortfolioMutation.mutate(portfolioToDelete.portfolio_id, {
                onSuccess: () => {
                    setDeleteModalOpen(false);
                    setPortfolioToDelete(null);
                    alert(`Portfolio "${portfolioToDelete.portfolio_name}" deleted successfully`);
                },
                onError: (error: any) => {
                    alert(error?.response?.data?.message || 'Failed to delete portfolio. Please try again.');
                }
            });
        }
    };

    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setIsEditModalOpen(true);
    };

    const handleDeleteUserRequest = (userId: number) => {
        setUserToDelete(userId);
        setIsDeleteUserModalOpen(true);
    };

    const confirmDeleteUser = () => {
        if (userToDelete) {
            deleteUserMutation.mutate(userToDelete, {
                onSuccess: () => {
                    setIsDeleteUserModalOpen(false);
                    setUserToDelete(null);
                },
                onError: (error: any) => {
                    alert(error?.response?.data?.message || 'Failed to delete user');
                }
            });
        }
    };

    return (
        <CommonContainer>
            <Box sx={styles.container}>
                {/* Header */}
                <Box sx={styles.header}>
                    <IconButton onClick={() => navigate(-1)} sx={styles.backButton}>
                        <Icon path={mdiArrowLeft} size={1} />
                    </IconButton>
                    <Box>
                        <Typography variant="h5" sx={styles.pageTitle}>Settings</Typography>
                        <Typography variant="body2" sx={styles.pageSubtitle}>Manage your profile and security preferences</Typography>
                    </Box>
                    <Export />
                    <Button
                        variant="outlined"
                        sx={{ ...styles.saveButton, marginLeft: '12px' }}
                        onClick={handleDropdownClick}
                        endIcon={<Icon path={mdiChevronDown} size={0.8} />}
                    >
                        Your portfolios
                    </Button>
                    <Menu
                        anchorEl={anchorEl}
                        open={openDropdown}
                        onClose={handleDropdownClose}
                        PaperProps={{
                            sx: {
                                ...styles.dialogPaper,
                                minWidth: 200,
                                mt: 1,
                            }
                        }}
                    >
                        {portfolios.length > 0 ? (
                            portfolios.map((portfolio: UserPortfolio) => (
                                <MenuItem
                                    key={portfolio.portfolio_id}
                                    sx={{
                                        color: 'white',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.05)' }
                                    }}
                                >
                                    <Typography variant="body2">{portfolio.portfolio_name}</Typography>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteClick(portfolio);
                                        }}
                                        sx={{ color: '#FF5252', ml: 2 }}
                                    >
                                        <Icon path={mdiDeleteOutline} size={0.7} />
                                    </IconButton>
                                </MenuItem>
                            ))
                        ) : (
                            <MenuItem disabled sx={{ color: 'text.secondary' }}>
                                No portfolios found
                            </MenuItem>
                        )}
                    </Menu>
                </Box>

                {/* Profile Card */}
                <Box sx={styles.sectionCard}>
                    <Box sx={styles.profileHeaderContent}>
                        <Avatar
                            src="/assets/profile-placeholder.png"
                            alt="Alex Morgan"
                            sx={styles.avatar}
                        />
                        <Box sx={styles.profileInfo}>
                            <Typography variant="h6" color="white">
                                {isLoading ? 'Loading...' : `${user?.first_name || ''} ${user?.last_name || ''}`}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                {isLoading ? '...' : user?.email || ''}
                            </Typography>
                        </Box>

                        <Box sx={styles.completionSection}>
                            <Box sx={styles.completionHeader}>
                                <Typography variant="caption" color="white">Profile Completion</Typography>
                                <Typography variant="caption" color="green">100%</Typography>
                            </Box>
                            <Box sx={styles.progressBarContainer}>
                                <Box sx={styles.progressBarFill} />
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* Profile Information */}
                <Box sx={styles.sectionCard}>
                    <Typography variant="h6" sx={styles.sectionTitle}>Profile Information</Typography>
                    <Typography variant="body2" sx={styles.sectionSubtitle}>Update your personal details here.</Typography>

                    <Box sx={styles.formGrid}>
                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Full Name</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiAccount} size={0.8} color="#99A1AF" />
                                <input
                                    type="text"
                                    defaultValue={user ? `${user.first_name} ${user.last_name}` : ''}
                                    key={user?.user_id} // Force re-render when user loads
                                />
                            </Box>
                        </Box>

                        {/* <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Username</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiAt} size={0.8} color="#99A1AF" />
                                <input type="text" defaultValue="alexm" />
                            </Box>
                        </Box> */}

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Email Address</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiEmail} size={0.8} color="#99A1AF" />
                                <input
                                    type="email"
                                    defaultValue={user?.email || ''}
                                    key={`email-${user?.user_id}`}
                                    readOnly
                                />
                            </Box>
                        </Box>



                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>User Role</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiAccount} size={0.8} color="#99A1AF" />
                                <input
                                    type="text"
                                    defaultValue={user?.role || ''}
                                    key={`role-${user?.user_id}`}
                                    readOnly
                                />
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* Admin Only Section */}
                {user && user.role === 'admin' && (
                    <Box>
                        <Box id="add-user-form">
                            <AddUser />
                        </Box>
                        <Box sx={{ mt: 3 }} />
                        <MarketAssignment />
                        <Box sx={{ mt: 3 }} />
                        <ListOfUsers
                            onEdit={handleEditUser}
                            onDelete={handleDeleteUserRequest}
                        />

                        {/* Edit User Modal */}
                        <Dialog
                            open={isEditModalOpen}
                            onClose={() => {
                                setIsEditModalOpen(false);
                                setEditingUser(null);
                            }}
                            maxWidth="md"
                            fullWidth
                            PaperProps={{
                                sx: {
                                    ...styles.dialogPaper,
                                    backgroundColor: 'rgba(23, 23, 23, 0.95)',
                                    backdropFilter: 'blur(10px)',
                                    backgroundImage: 'none',
                                    borderRadius: '12px',
                                }
                            }}
                        >
                            {editingUser && (
                                <AddUser
                                    key={editingUser.user_id}
                                    editingUser={editingUser}
                                    onCancelEdit={() => {
                                        setIsEditModalOpen(false);
                                        setEditingUser(null);
                                    }}
                                    isModal={true}
                                />
                            )}
                        </Dialog>
                    </Box>
                )}

                {/* Login & Security — real <form> + autocomplete tokens so browsers/password managers can fill current password while it stays masked (type=password). */}
                <Box sx={styles.sectionCard} component="section" aria-labelledby="login-security-heading">
                    <Typography id="login-security-heading" variant="h6" sx={styles.sectionTitle}>Login & Security</Typography>
                    <Typography variant="body2" sx={styles.sectionSubtitle}>Update your password to keep your account secure</Typography>

                    <Box
                        component="form"
                        key={`login-security-form-${user?.user_id ?? 'pending'}`}
                        onSubmit={handlePasswordUpdate}
                        autoComplete="on"
                        noValidate
                    >
                        {/* Associates saved login with this change-password flow (improves autofill for current-password). */}
                        <input
                            type="text"
                            name="username"
                            autoComplete="username"
                            value={user?.email ?? ''}
                            readOnly
                            tabIndex={-1}
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                width: 1,
                                height: 1,
                                padding: 0,
                                margin: -1,
                                overflow: 'hidden',
                                clip: 'rect(0,0,0,0)',
                                whiteSpace: 'nowrap',
                                border: 0,
                            }}
                        />

                        <Box sx={styles.formGrid}>
                            <Box sx={styles.inputGroup}>
                                <Typography variant="caption" sx={styles.inputLabel}>Current Password</Typography>
                                <Box sx={styles.inputField}>
                                    <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                    <input
                                        ref={currentPasswordRef}
                                        id="profile-current-password"
                                        name="current-password"
                                        type={showCurrentPassword ? 'text' : 'password'}
                                        defaultValue=""
                                        readOnly={currentPasswordReadonly}
                                        onFocus={() => setCurrentPasswordReadonly(false)}
                                        placeholder="Enter current password"
                                        autoComplete="current-password"
                                        autoCapitalize="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                    />
                                    <IconButton
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        size="small"
                                        sx={{ p: 0.5 }}
                                        aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                                    >
                                        <Icon path={showCurrentPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                    </IconButton>
                                </Box>
                                <Typography variant="caption" sx={{ mt: 0.75, display: 'block', color: '#94A3B8' }}>
                                    Don&apos;t remember your current password?
                                </Typography>
                                <Button
                                    type="button"
                                    variant="outlined"
                                    size="small"
                                    onClick={handleForgotPasswordFromSettings}
                                    disabled={forgotPasswordNavBusy || changePasswordMutation.isPending}
                                    sx={{
                                        mt: 1,
                                        textTransform: 'none',
                                        alignSelf: 'flex-start',
                                        borderColor: 'rgba(125, 211, 252, 0.5)',
                                        color: '#7dd3fc',
                                        '&:hover': {
                                            borderColor: '#7dd3fc',
                                            backgroundColor: 'rgba(125, 211, 252, 0.08)',
                                        },
                                    }}
                                >
                                    {forgotPasswordNavBusy ? 'Signing out…' : 'Forgot password'}
                                </Button>
                            </Box>

                            <Box sx={styles.inputGroup}>
                                <Typography variant="caption" sx={styles.inputLabel}>New Password</Typography>
                                <Box sx={styles.inputField}>
                                    <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                    <input
                                        id="profile-new-password"
                                        name="new-password"
                                        type={showNewPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        autoCapitalize="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                    />
                                    <IconButton
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        size="small"
                                        sx={{ p: 0.5 }}
                                        aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                                    >
                                        <Icon path={showNewPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                    </IconButton>
                                </Box>
                            </Box>

                            <Box sx={styles.inputGroup}>
                                <Typography variant="caption" sx={styles.inputLabel}>Confirm New Password</Typography>
                                <Box sx={styles.inputField}>
                                    <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                    <input
                                        id="profile-confirm-password"
                                        name="new-password-confirm"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        autoCapitalize="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                    />
                                    <IconButton
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        size="small"
                                        sx={{ p: 0.5 }}
                                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                    >
                                        <Icon path={showConfirmPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            sx={styles.updateButton}
                            disabled={changePasswordMutation.isPending}
                        >
                            {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                        </Button>
                    </Box>
                </Box>

                {/* Bottom Actions */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
                    <Button variant="outlined" sx={styles.logoutButton} onClick={handleLogoutClick}>
                        <Icon path={mdiLogout} size={0.8} />
                        Logout
                    </Button>
                </Box>



                {/* Logout Confirmation Modal */}
                <Dialog
                    open={isLogoutModalOpen}
                    onClose={handleCloseModal}
                    PaperProps={{ sx: styles.dialogPaper }}
                >
                    <DialogTitle sx={styles.dialogTitle}>Are you sure?</DialogTitle>
                    <DialogContent sx={{ padding: 0 }}>
                        <DialogContentText sx={styles.dialogContentText}>
                            This will sign you out of your account on all active devices. You will need to enter your password to sign back in.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={styles.dialogActions}>
                        <Button variant="outlined" onClick={handleCloseModal} sx={styles.cancelButton}>
                            Cancel
                        </Button>
                        <Button variant="contained" onClick={handleConfirmLogout} sx={styles.confirmButton} type="button">
                            Sign out
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Delete Portfolio Confirmation Modal */}
                <DeletePortfolio
                    open={deleteModalOpen}
                    onClose={() => !deletePortfolioMutation.isPending && setDeleteModalOpen(false)}
                    onDelete={confirmDeletePortfolio}
                    portfolioName={portfolioToDelete?.portfolio_name}
                    loading={deletePortfolioMutation.isPending}
                />

                {/* Delete User Confirmation Modal */}
                <Dialog
                    open={isDeleteUserModalOpen}
                    onClose={() => !deleteUserMutation.isPending && setIsDeleteUserModalOpen(false)}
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
                            This action <strong>cannot be undone</strong>.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={styles.dialogActions}>
                        <Button
                            onClick={() => setIsDeleteUserModalOpen(false)}
                            sx={styles.cancelButton}
                            disabled={deleteUserMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmDeleteUser}
                            sx={styles.confirmButton}
                            disabled={deleteUserMutation.isPending}
                        >
                            {deleteUserMutation.isPending ? 'Deleting...' : 'Delete Permanently'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </CommonContainer>
    );
};

export default ProfileSettings;
