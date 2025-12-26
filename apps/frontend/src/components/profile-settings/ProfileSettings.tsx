import { useState } from 'react';
import { Box, Typography, Button, IconButton, Avatar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowLeft, mdiAccount, mdiEmail, mdiPhone, mdiLockOutline, mdiLogout, mdiAt, mdiEye, mdiEyeOff } from '@mdi/js';
import { useNavigate } from 'react-router';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import CommonContainer from '../common-container/CommonContainer';
import { useLogout, useProfile, useChangePassword } from '../../api-hooks/auth/useAuth';

const ProsileSettings = () => {
    const styles = useProfileSettingsStyles();
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    const logout = useLogout();
    const { data: user, isLoading } = useProfile();
    const changePasswordMutation = useChangePassword();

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

    const handleConfirmLogout = () => {
        logout();
        setIsLogoutModalOpen(false);
        navigate('/login', { replace: true });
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
                    <Button variant="outlined" sx={styles.saveButton}>Save Changes</Button>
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
                            <Typography variant="caption" sx={styles.inputLabel}>Phone Number</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiPhone} size={0.8} color="#99A1AF" />
                                <input type="tel" defaultValue="+1 (555) 000-0000" />
                            </Box>
                        </Box>
                    </Box>
                </Box>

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
            </Box>
        </CommonContainer>
    );
};

export default ProsileSettings;
