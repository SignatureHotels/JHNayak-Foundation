import { useState } from 'react';
import { Box, Typography, Button, IconButton, Avatar, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowLeft, mdiAccount, mdiEmail, mdiPhone, mdiLockOutline, mdiLogout, mdiAt } from '@mdi/js';
import { useNavigate } from 'react-router';
import { useProfileSettingsStyles } from './ProfileSettings.styles';
import CommonContainer from '../common-container/CommonContainer';

const ProsileSettings = () => {
    const styles = useProfileSettingsStyles();
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    const handleLogoutClick = () => {
        setIsLogoutModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsLogoutModalOpen(false);
    };

    const handleConfirmLogout = () => {
        // Perform logout logic here (e.g., clear tokens)
        console.log("Logging out...");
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
                            <Typography variant="h6" color="white">Alex Morgan</Typography>
                            <Typography variant="body2" color="textSecondary">alex.morgan@example.com</Typography>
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
                                <input type="text" defaultValue="Alex Morgan" />
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Username</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiAt} size={0.8} color="#99A1AF" />
                                <input type="text" defaultValue="alexm" />
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Email Address</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiEmail} size={0.8} color="#99A1AF" />
                                <input type="email" defaultValue="alex.morgan@example.com" />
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
                                <input type="password" placeholder="" />
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>New Password</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                <input type="password" placeholder="" />
                            </Box>
                        </Box>

                        <Box sx={styles.inputGroup}>
                            <Typography variant="caption" sx={styles.inputLabel}>Confirm New Password</Typography>
                            <Box sx={styles.inputField}>
                                <Icon path={mdiLockOutline} size={0.8} color="#99A1AF" />
                                <input type="password" placeholder="" />
                            </Box>
                        </Box>
                    </Box>

                    <Button variant="contained" sx={styles.updateButton}>Update Password</Button>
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
