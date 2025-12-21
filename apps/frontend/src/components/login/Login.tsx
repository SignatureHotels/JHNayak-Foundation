import { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import Icon from '@mdi/react';
import { mdiEyeOutline, mdiEyeOffOutline } from '@mdi/js';
import { useNavigate } from 'react-router';
import { useLoginStyles } from './Login.styles';
import CardLayout from '../card-layout/CardLayout';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'otp';

const Login = () => {
    const styles = useLoginStyles();
    const navigate = useNavigate();
    const [mode, setMode] = useState<AuthMode>('signin');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [email, setEmail] = useState('');

    const handleTogglePassword = () => setShowPassword(!showPassword);
    const handleToggleConfirmPassword = () => setShowConfirmPassword(!showConfirmPassword);

    const handleSignIn = () => navigate('/portfolio');
    const handleShareOTP = () => setMode('otp');
    const handleResetPassword = () => setMode('signin');

    return (
        <Box sx={styles.root}>


            {/* Main Card with CardLayout */}
            <CardLayout variant="black" sx={styles.card}>

                <Box>
                    <Typography sx={styles.title}>
                        {mode === 'signin' && 'Sign in'}
                        {mode === 'signup' && 'Create Account'}
                        {mode === 'forgot' && 'Forgot Password'}
                        {mode === 'otp' && 'Forgot Password'}
                    </Typography>
                    <Typography sx={styles.subtitle}>
                        {mode === 'signin' && 'Please login to continue to your account.'}
                        {mode === 'signup' && 'Enter the details to create account.'}
                        {mode === 'forgot' && 'Please login to continue to your account.'}
                        {mode === 'otp' && 'Please login to continue to your account.'}
                    </Typography>
                </Box>

                <Box component="form" sx={styles.form} onSubmit={(e) => e.preventDefault()}>

                    {(mode === 'signin' || mode === 'signup' || mode === 'forgot') && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>Email</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box
                                    component="input"
                                    sx={styles.input}
                                    type="email"
                                    placeholder="bernailab@gmail.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </Box>
                        </Box>
                    )}

                    {mode === 'otp' && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>Email</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box
                                    component="input"
                                    sx={styles.input}
                                    type="email"
                                    value={email || "bernailab@gmail.com"}
                                    readOnly
                                />
                            </Box>
                        </Box>
                    )}

                    {mode === 'otp' && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>OTP</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box component="input" sx={styles.input} type="text" placeholder="Enter OTP" />
                            </Box>
                        </Box>
                    )}

                    {(mode === 'signin' || mode === 'signup') && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>Password</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box
                                    component="input"
                                    sx={styles.input}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Password"
                                />
                                <Box component="button" type="button" sx={styles.passwordToggle} onClick={handleTogglePassword}>
                                    <Icon path={showPassword ? mdiEyeOffOutline : mdiEyeOutline} size={0.8} />
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {mode === 'signup' && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>Confirm Password</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box
                                    component="input"
                                    sx={styles.input}
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder="Confirm Password"
                                />
                                <Box component="button" type="button" sx={styles.passwordToggle} onClick={handleToggleConfirmPassword}>
                                    <Icon path={showConfirmPassword ? mdiEyeOffOutline : mdiEyeOutline} size={0.8} />
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {mode === 'signin' && (
                        <Box sx={styles.optionsRow}>
                            <Box component="label" sx={styles.checkboxLabel}>
                                <Box component="input" type="checkbox" sx={styles.checkbox} />
                                Keep me logged in
                            </Box>
                            <Box component="span" sx={styles.forgotPassword} onClick={() => setMode('forgot')}>
                                Forgot password?
                            </Box>
                        </Box>
                    )}

                    {mode === 'signin' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleSignIn}>
                            Sign in
                        </Button>
                    )}

                    {mode === 'signup' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleSignIn}>
                            Create Account
                        </Button>
                    )}

                    {mode === 'forgot' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleShareOTP}>
                            Share OTP
                        </Button>
                    )}

                    {mode === 'otp' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleResetPassword}>
                            Reset Password
                        </Button>
                    )}

                </Box>

                <Box>
                    {mode === 'signin' && (
                        <Typography sx={styles.footerText}>
                            Don't have a account?
                            <Box component="span" sx={styles.linkText} onClick={() => setMode('signup')}>Sign Up</Box>
                        </Typography>
                    )}

                    {mode === 'signup' && (
                        <Typography sx={styles.footerText}>
                            Already have a account?
                            <Box component="span" sx={styles.linkText} onClick={() => setMode('signin')}>Sign In</Box>
                        </Typography>
                    )}

                    {(mode === 'forgot' || mode === 'otp') && (
                        <Typography sx={styles.footerText}>
                            Remember your password?
                            <Box component="span" sx={styles.linkText} onClick={() => setMode('signin')}>Sign In</Box>
                        </Typography>
                    )}
                </Box>

            </CardLayout>

            <Box sx={styles.poweredBy}>
                <Typography sx={{ color: '#94A3B8', fontSize: '12px' }}>Powered By</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {/* Placeholder for bear logo if available, else just text for now as per image reference */}
                    <Typography sx={{ fontWeight: 600, color: 'white', fontSize: '12px' }}>BERN AI LAB</Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default Login;
