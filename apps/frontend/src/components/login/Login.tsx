import { useState } from 'react';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import Icon from '@mdi/react';
import { mdiEyeOutline, mdiEyeOffOutline } from '@mdi/js';
import { useNavigate } from 'react-router';
import { useLoginStyles } from './Login.styles';
import CardLayout from '../card-layout/CardLayout';
import { useLogin, useSignup, useForgotPassword, useResetPassword } from '../../api-hooks/auth/useAuth';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'otp';

const Login = () => {
    const styles = useLoginStyles();
    const navigate = useNavigate();
    const [mode, setMode] = useState<AuthMode>('signin');

    // Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [otp, setOtp] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Hooks
    const loginMutation = useLogin();
    const signupMutation = useSignup();
    const forgotPasswordMutation = useForgotPassword();
    const resetPasswordMutation = useResetPassword();

    const handleTogglePassword = () => setShowPassword(!showPassword);
    const handleToggleConfirmPassword = () => setShowConfirmPassword(!showConfirmPassword);

    const handleSignIn = () => {
        setErrorMsg(null);
        if (!email || !password) {
            setErrorMsg('Please enter email and password');
            return;
        }
        loginMutation.mutate({ email, password }, {
            onSuccess: (data) => {
                localStorage.setItem('token', data.access_token);
                // Ideally use a context to update auth state
                navigate('/portfolio');
            },
            onError: (err: any) => {
                setErrorMsg(err.response?.data?.message || 'Login failed');
            }
        });
    };

    const handleSignUp = () => {
        setErrorMsg(null);
        if (!email || !password || !firstName || !lastName) {
            setErrorMsg('All fields are required');
            return;
        }
        if (password !== confirmPassword) {
            setErrorMsg('Passwords do not match');
            return;
        }

        signupMutation.mutate({ email, password, first_name: firstName, last_name: lastName }, {
            onSuccess: () => {
                alert('Account created! Please sign in.');
                setMode('signin');
            },
            onError: (err: any) => {
                setErrorMsg(err.response?.data?.message || 'Signup failed');
            }
        });
    };

    const handleShareOTP = () => {
        setErrorMsg(null);
        if (!email) {
            setErrorMsg('Please enter your email');
            return;
        }
        forgotPasswordMutation.mutate({ email }, {
            onSuccess: () => {
                setMode('otp');
            },
            onError: (err: any) => {
                setErrorMsg(err.response?.data?.message || 'Failed to send OTP');
            }
        });
    };

    const handleResetPassword = () => {
        setErrorMsg(null);
        if (!otp || !password) {
            setErrorMsg('Please enter OTP and new password');
            return;
        }
        resetPasswordMutation.mutate({ email, otp, newPassword: password }, {
            onSuccess: () => {
                alert('Password reset successfully!');
                setMode('signin');
            },
            onError: (err: any) => {
                setErrorMsg(err.response?.data?.message || 'Reset failed');
            }
        });
    };

    const isLoading = loginMutation.isPending || signupMutation.isPending || forgotPasswordMutation.isPending || resetPasswordMutation.isPending;

    return (
        <Box sx={styles.root}>
            <CardLayout variant="black" sx={styles.card}>
                <Box>
                    <Typography sx={styles.title}>
                        {mode === 'signin' && 'Sign in'}
                        {mode === 'signup' && 'Create Account'}
                        {mode === 'forgot' && 'Forgot Password'}
                        {mode === 'otp' && 'Reset Password'}
                    </Typography>
                    <Typography sx={styles.subtitle}>
                        {mode === 'signin' && 'Please login to continue to your account.'}
                        {mode === 'signup' && 'Enter the details to create account.'}
                        {mode === 'forgot' && 'Enter email to receive OTP.'}
                        {mode === 'otp' && 'Enter OTP and new password.'}
                    </Typography>
                </Box>

                {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

                <Box component="form" sx={styles.form} onSubmit={(e) => e.preventDefault()}>

                    {mode === 'signup' && (
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Box sx={styles.inputGroup}>
                                <Typography sx={styles.inputLabel}>First Name</Typography>
                                <Box sx={styles.inputWrapper}>
                                    <Box component="input" sx={styles.input} type="text" placeholder="John" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                                </Box>
                            </Box>
                            <Box sx={styles.inputGroup}>
                                <Typography sx={styles.inputLabel}>Last Name</Typography>
                                <Box sx={styles.inputWrapper}>
                                    <Box component="input" sx={styles.input} type="text" placeholder="Doe" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                                </Box>
                            </Box>
                        </Box>
                    )}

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
                        <>
                            <Box sx={styles.inputGroup}>
                                <Typography sx={styles.inputLabel}>Email</Typography>
                                <Box sx={styles.inputWrapper}>
                                    <Box component="input" sx={styles.input} type="email" value={email} readOnly />
                                </Box>
                            </Box>
                            <Box sx={styles.inputGroup}>
                                <Typography sx={styles.inputLabel}>OTP</Typography>
                                <Box sx={styles.inputWrapper}>
                                    <Box component="input" sx={styles.input} type="text" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
                                </Box>
                            </Box>
                        </>
                    )}

                    {(mode === 'signin' || mode === 'signup' || mode === 'otp') && (
                        <Box sx={styles.inputGroup}>
                            <Typography sx={styles.inputLabel}>{mode === 'otp' ? 'New Password' : 'Password'}</Typography>
                            <Box sx={styles.inputWrapper}>
                                <Box
                                    component="input"
                                    sx={styles.input}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                                <Box component="button" type="button" sx={styles.passwordToggle} onClick={handleToggleConfirmPassword}>
                                    <Icon path={showConfirmPassword ? mdiEyeOffOutline : mdiEyeOutline} size={0.8} />
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {mode === 'signin' && (
                        <Box sx={styles.optionsRow}>
                            {/* <Box component="label" sx={styles.checkboxLabel}>
                                <Box component="input" type="checkbox" sx={styles.checkbox} />
                                Keep me logged in
                            </Box> */}
                            <Box component="span" sx={styles.forgotPassword} onClick={() => setMode('forgot')}>
                                Forgot password?
                            </Box>
                        </Box>
                    )}

                    {mode === 'signin' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleSignIn} disabled={isLoading}>
                            {isLoading ? <CircularProgress size={24} /> : 'Sign in'}
                        </Button>
                    )}

                    {mode === 'signup' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleSignUp} disabled={isLoading}>
                            {isLoading ? <CircularProgress size={24} /> : 'Create Account'}
                        </Button>
                    )}

                    {mode === 'forgot' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleShareOTP} disabled={isLoading}>
                            {isLoading ? <CircularProgress size={24} /> : 'Share OTP'}
                        </Button>
                    )}

                    {mode === 'otp' && (
                        <Button sx={styles.submitButtonPrimary} fullWidth onClick={handleResetPassword} disabled={isLoading}>
                            {isLoading ? <CircularProgress size={24} /> : 'Reset Password'}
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
                    <Typography sx={{ fontWeight: 600, color: 'white', fontSize: '12px' }}>BERN AI LAB</Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default Login;
