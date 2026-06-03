import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiEyeOutline, mdiEyeOffOutline } from '@mdi/js';
import { useLocation, useNavigate } from 'react-router';
import { useLoginStyles } from './Login.styles';
import CardLayout from '../card-layout/CardLayout';
import {
  useLogin,
  useSignupInit,
  useSignupComplete,
  useForgotPassword,
  useResetPassword,
} from '../../api-hooks/auth/useAuth';
import { getPasswordPolicyViolation } from '../../utils/password-policy';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'otp';

type ErrorResponse = { message?: string };
type FromLocation = { pathname: string; search?: string };
type LocationState = { from?: FromLocation };

const getErrorMessage = (err: unknown, fallback: string) => {
  const maybeAxios = err as { response?: { data?: ErrorResponse } };
  return maybeAxios.response?.data?.message ?? fallback;
};

const Login = () => {
  const styles = useLoginStyles();
  const navigate = useNavigate();
  const location = useLocation();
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
  const signupInitMutation = useSignupInit();
  const signupCompleteMutation = useSignupComplete();
  const forgotPasswordMutation = useForgotPassword();
  const resetPasswordMutation = useResetPassword();

  const handleTogglePassword = () => setShowPassword(!showPassword);
  const handleToggleConfirmPassword = () =>
    setShowConfirmPassword(!showConfirmPassword);

  const [signupStep, setSignupStep] = useState(1); // 1: Details, 2: OTP & Password

  /** Open Forgot password after settings logout (`/login?forgot=1` + optional sessionStorage email). */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('forgot') !== '1') return;
    setMode('forgot');
    setErrorMsg(null);
    try {
      const hinted = sessionStorage.getItem('ef_prefill_login_email');
      if (hinted) {
        setEmail(hinted);
        sessionStorage.removeItem('ef_prefill_login_email');
      }
    } catch {
      // private mode / storage blocked
    }
    if (location.search) {
      navigate('/login', { replace: true });
    }
  }, [location.search, location.pathname, navigate]);

  const handleSignIn = () => {
    setErrorMsg(null);
    if (!email || !password) {
      setErrorMsg('Please enter email and password');
      return;
    }
    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          const from = (location.state as LocationState | null)?.from;
          const redirectTo =
            (from?.pathname ? `${from.pathname}${from.search || ''}` : null) ??
            '/portfolio';
          navigate(redirectTo, { replace: true });
        },
        onError: (err: unknown) => {
          setErrorMsg(getErrorMessage(err, 'Login failed'));
        },
      }
    );
  };

  const handleSignupInit = () => {
    setErrorMsg(null);
    if (!email || !firstName || !lastName) {
      setErrorMsg('Name and Email are required');
      return;
    }
    signupInitMutation.mutate(
      { email, first_name: firstName, last_name: lastName },
      {
        onSuccess: (data) => {
          alert(data.message || 'OTP sent to your email.');
          setSignupStep(2);
        },
        onError: (err: unknown) => {
          setErrorMsg(getErrorMessage(err, 'Signup initiation failed'));
        },
      }
    );
  };

  const handleSignupComplete = () => {
    setErrorMsg(null);
    if (!otp || !password) {
      setErrorMsg('OTP and Password are required');
      return;
    }
    const passwordPolicyViolation = getPasswordPolicyViolation(password);
    if (passwordPolicyViolation) {
      setErrorMsg(passwordPolicyViolation);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    signupCompleteMutation.mutate(
      { email, otp, password },
      {
        onSuccess: () => {
          alert('Account created successfully! Please sign in.');
          setMode('signin');
          setSignupStep(1);
          setOtp('');
          setPassword('');
          setConfirmPassword('');
        },
        onError: (err: unknown) => {
          setErrorMsg(getErrorMessage(err, 'Signup failed'));
        },
      }
    );
  };

  const handleShareOTP = () => {
    setErrorMsg(null);
    if (!email) {
      setErrorMsg('Please enter your email');
      return;
    }
    forgotPasswordMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setMode('otp');
        },
        onError: (err: unknown) => {
          setErrorMsg(getErrorMessage(err, 'Failed to send OTP'));
        },
      }
    );
  };

  const handleResetPassword = () => {
    setErrorMsg(null);
    if (!otp || !password) {
      setErrorMsg('Please enter OTP and new password');
      return;
    }
    const passwordPolicyViolation = getPasswordPolicyViolation(password);
    if (passwordPolicyViolation) {
      setErrorMsg(passwordPolicyViolation);
      return;
    }
    resetPasswordMutation.mutate(
      { email, otp, newPassword: password },
      {
        onSuccess: () => {
          alert('Password reset successfully!');
          setOtp('');
          setPassword('');
          setMode('signin');
        },
        onError: (err: unknown) => {
          setErrorMsg(getErrorMessage(err, 'Reset failed'));
        },
      }
    );
  };

  const isLoading =
    loginMutation.isPending ||
    signupInitMutation.isPending ||
    signupCompleteMutation.isPending ||
    forgotPasswordMutation.isPending ||
    resetPasswordMutation.isPending;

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
            {mode === 'signup' &&
              signupStep === 1 &&
              'Enter details to verify email.'}
            {mode === 'signup' &&
              signupStep === 2 &&
              'Enter OTP and set password.'}
            {mode === 'forgot' && 'Enter email to receive OTP.'}
            {mode === 'otp' && 'Enter OTP and new password.'}
          </Typography>
        </Box>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Box
          component="form"
          sx={styles.form}
          onSubmit={(e) => e.preventDefault()}
        >
          {mode === 'signup' && signupStep === 1 && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box sx={styles.inputGroup}>
                <Typography sx={styles.inputLabel}>First Name</Typography>
                <Box sx={styles.inputWrapper}>
                  <Box
                    component="input"
                    sx={styles.input}
                    type="text"
                    placeholder="John"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </Box>
              </Box>
              <Box sx={styles.inputGroup}>
                <Typography sx={styles.inputLabel}>Last Name</Typography>
                <Box sx={styles.inputWrapper}>
                  <Box
                    component="input"
                    sx={styles.input}
                    type="text"
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </Box>
              </Box>
            </Box>
          )}

          {/* Email Field - Visible in Signin, Signup (Step 1), Forgot, OTP(readonly) */}
          {(mode === 'signin' ||
            (mode === 'signup' && signupStep === 1) ||
            mode === 'forgot' ||
            mode === 'otp') && (
            <Box sx={styles.inputGroup}>
              <Typography sx={styles.inputLabel}>Email</Typography>
              <Box sx={styles.inputWrapper}>
                <Box
                  component="input"
                  sx={styles.input}
                  type="email"
                  placeholder="bernailab@gmail.com"
                  value={email}
                  readOnly={
                    mode === 'otp' || (mode === 'signup' && signupStep === 2)
                  } // Readonly in OTP modes
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Box>
            </Box>
          )}

          {/* OTP Field - Visible in Signup (Step 2) or Reset Password (OTP mode) */}
          {(mode === 'otp' || (mode === 'signup' && signupStep === 2)) && (
            <Box sx={styles.inputGroup}>
              <Typography sx={styles.inputLabel}>OTP</Typography>
              <Box sx={styles.inputWrapper}>
                <Box
                  component="input"
                  sx={styles.input}
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </Box>
            </Box>
          )}

          {/* Password Fields - Signin, Signup (Step 2), OTP(Reset) */}
          {(mode === 'signin' ||
            (mode === 'signup' && signupStep === 2) ||
            mode === 'otp') && (
            <Box sx={styles.inputGroup}>
              <Typography sx={styles.inputLabel}>
                {mode === 'otp' || (mode === 'signup' && signupStep === 2)
                  ? 'New Password'
                  : 'Password'}
              </Typography>
              <Box sx={styles.inputWrapper}>
                <Box
                  component="input"
                  sx={styles.input}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Box
                  component="button"
                  type="button"
                  sx={styles.passwordToggle}
                  onClick={handleTogglePassword}
                >
                  <Icon
                    path={showPassword ? mdiEyeOffOutline : mdiEyeOutline}
                    size={0.8}
                  />
                </Box>
              </Box>
            </Box>
          )}

          {/* Confirm Password - Signup (Step 2) Only */}
          {mode === 'signup' && signupStep === 2 && (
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
                <Box
                  component="button"
                  type="button"
                  sx={styles.passwordToggle}
                  onClick={handleToggleConfirmPassword}
                >
                  <Icon
                    path={
                      showConfirmPassword ? mdiEyeOffOutline : mdiEyeOutline
                    }
                    size={0.8}
                  />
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
              <Box
                component="span"
                sx={styles.forgotPassword}
                onClick={() => setMode('forgot')}
              >
                <Typography variant="body2">Forgot password?</Typography>
              </Box>
            </Box>
          )}

          {mode === 'signin' && (
            <Button
              sx={styles.submitButtonPrimary}
              fullWidth
              onClick={handleSignIn}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Sign in'}
            </Button>
          )}

          {mode === 'signup' && signupStep === 1 && (
            <Button
              sx={styles.submitButtonPrimary}
              fullWidth
              onClick={handleSignupInit}
              disabled={isLoading}
            >
              {isLoading ? (
                <CircularProgress size={24} />
              ) : (
                'Verify Email (Send OTP)'
              )}
            </Button>
          )}

          {mode === 'signup' && signupStep === 2 && (
            <Button
              sx={styles.submitButtonPrimary}
              fullWidth
              onClick={handleSignupComplete}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Create Account'}
            </Button>
          )}

          {mode === 'signup' && signupStep === 2 && (
            <Button
              sx={{
                ...styles.submitButtonPrimary,
                mt: 1,
                bgcolor: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
              fullWidth
              onClick={() => setSignupStep(1)}
              disabled={isLoading}
            >
              Back
            </Button>
          )}

          {mode === 'forgot' && (
            <Button
              sx={styles.submitButtonPrimary}
              fullWidth
              onClick={handleShareOTP}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Share OTP'}
            </Button>
          )}

          {mode === 'otp' && (
            <Button
              sx={styles.submitButtonPrimary}
              fullWidth
              onClick={handleResetPassword}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Reset Password'}
            </Button>
          )}
        </Box>

        <Box>
          {mode === 'signin' && (
            <Typography sx={styles.footerText}>
              Don't have a account?
              {/* <Box
                component="span"
                sx={styles.linkText}
                onClick={() => {
                  setMode('signup');
                  setSignupStep(1);
                }}
              >
                Sign Up
              </Box> */}
            </Typography>
          )}

          {mode === 'signup' && (
            <Typography sx={styles.footerText}>
              Already have a account?
              <Box
                component="span"
                sx={styles.linkText}
                onClick={() => setMode('signin')}
              >
                Sign In
              </Box>
            </Typography>
          )}

          {(mode === 'forgot' || mode === 'otp') && (
            <Typography sx={styles.footerText}>
              Remember your password?
              <Box
                component="span"
                sx={styles.linkText}
                onClick={() => setMode('signin')}
              >
                Sign In
              </Box>
            </Typography>
          )}
        </Box>
      </CardLayout>

      <Box sx={styles.poweredBy}>
        <Typography sx={{ color: '#94A3B8', fontSize: '12px' }}>
          Powered By
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            sx={{ fontWeight: 600, color: 'white', fontSize: '12px' }}
          >
            BERN AI LAB
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
