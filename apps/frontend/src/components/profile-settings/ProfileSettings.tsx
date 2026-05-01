import { useState } from 'react';
import { Box, Typography, Button, IconButton, Avatar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Menu, MenuItem } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowLeft, mdiAccount, mdiEmail, mdiPhone, mdiLockOutline, mdiLogout, mdiEye, mdiEyeOff, mdiDeleteOutline, mdiChevronDown } from '@mdi/js';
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

const ProfileSettings = () => {
    const styles = useProfileSettingsStyles();
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [portfolioToDelete, setPortfolioToDelete] = useState<UserPortfolio | null>(null);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);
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

    // Password State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Visibility State
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handlePasswordUpdate = () => {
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
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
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

    const handleEditUser = (userId: number) => {
        setEditingUserId(userId);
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
                            onClose={() => setIsEditModalOpen(false)}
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
                            <AddUser
                                editingUserId={editingUserId}
                                onCancelEdit={() => {
                                    setIsEditModalOpen(false);
                                    setEditingUserId(null);
                                }}
                                isModal={true}
                            />
                        </Dialog>
                    </Box>
                )}

                {/* Login & Security */}
                <Box sx={styles.sectionCard}>
                    <Typography variant="h6" sx={styles.sectionTitle}>Login & Security</Typography>
                    <Typography variant="body2" sx={styles.sectionSubtitle}>Update your password to keep your account secure</Typography>

                    <Box sx={styles.formGrid}>
                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Current Password</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                <input
                                    type={showCurrentPassword ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter current password"
                                    autoComplete="current-password"
                                />
                                <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} size="small" sx={{ p: 0.5 }}>
                                    <Icon path={showCurrentPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                </IconButton>
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>New Password</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                />
                                <IconButton onClick={() => setShowNewPassword(!showNewPassword)} size="small" sx={{ p: 0.5 }}>
                                    <Icon path={showNewPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                </IconButton>
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Confirm New Password</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                />
                                <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} size="small" sx={{ p: 0.5 }}>
                                    <Icon path={showConfirmPassword ? mdiEyeOff : mdiEye} size={0.8} color="#99A1AF" />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>

                    <Button
                        variant="contained"
                        sx={styles.updateButton}
                        onClick={handlePasswordUpdate}
                        disabled={changePasswordMutation.isPending}
                    >
                        {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
                    </Button>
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
