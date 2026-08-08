import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';
import {
  fontFamilies,
  useCommonStyles,
} from '../../assets/styles/commonStyles';

const diamondPattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <path d="M14 1.5 L26.5 14 L14 26.5 L1.5 14 Z" fill="none" stroke="rgba(27, 67, 50, 0.12)" stroke-width="1"/>
  </svg>`
)}")`;

export const useLoginStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      height: '100vh',
      width: '100%',
      minHeight: '100vh',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyCenter,
      ...commonStyles.flexAlignCenter,
      backgroundColor: themeColors.pageBackground,
      backgroundImage: diamondPattern,
      backgroundSize: '28px 28px',
      backgroundRepeat: 'repeat',
      position: 'relative' as const,
      overflow: 'hidden',
    },
    logoContainer: {
      position: 'absolute' as const,
      top: theme.spacing(4),
      left: theme.spacing(6),
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      zIndex: 2,
      [theme.breakpoints.down('sm')]: {
        top: theme.spacing(2),
        left: theme.spacing(2),
      },
    },
    logoImage: {
      height: 24,
      objectFit: 'contain' as const,
    },
    card: {
      maxWidth: 440,
      width: '100%',
      backgroundColor: themeColors.white,
      border: `1px solid ${themeColors.neutralPale}`,
      borderRadius: 16,
      boxShadow: '0 16px 40px rgba(27, 67, 50, 0.08)',
      ...commonStyles.flexColumnGap(3),
      zIndex: 2,
      margin: theme.spacing(2),
      padding: theme.spacing(5),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(3),
      },
    },
    title: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.75rem, 3vw, 2rem)',
      color: themeColors.primary,
      marginBottom: theme.spacing(1),
    },
    subtitle: {
      fontFamily: fontFamilies.body,
      fontSize: '0.875rem',
      color: themeColors.neutralMid,
      marginBottom: theme.spacing(1),
      lineHeight: 1.5,
    },
    form: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(2.5),
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(1),
      flex: 1,
    },
    inputLabel: {
      fontFamily: fontFamilies.label,
      color: themeColors.primary,
      fontSize: '0.8125rem',
      fontWeight: 500,
      letterSpacing: '0.02em',
    },
    inputWrapper: {
      position: 'relative' as const,
      display: 'flex',
      alignItems: 'center',
    },
    input: {
      width: '100%',
      boxSizing: 'border-box' as const,
      padding: '12px 16px',
      borderRadius: '10px',
      border: `1px solid ${themeColors.neutralLighter}`,
      background: themeColors.pageBackground,
      color: themeColors.neutral,
      fontFamily: fontFamilies.body,
      fontSize: '0.875rem',
      outline: 'none',
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      '&::placeholder': {
        color: themeColors.neutralLight,
        opacity: 1,
      },
      '&:focus': {
        borderColor: themeColors.primaryLight,
        boxShadow: `0 0 0 3px ${themeColors.primaryPale}`,
      },
    },
    passwordToggle: {
      position: 'absolute' as const,
      right: 12,
      top: '50%',
      transform: 'translateY(-50%)',
      cursor: 'pointer',
      color: themeColors.neutralMid,
      background: 'none',
      border: 'none',
      padding: 0,
      display: 'flex',
      alignItems: 'center',
      '&:hover': {
        color: themeColors.primary,
      },
    },
    optionsRow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      marginTop: theme.spacing(-1),
    },
    checkboxLabel: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      color: themeColors.neutralMid,
      fontSize: '0.8125rem',
      cursor: 'pointer',
      userSelect: 'none' as const,
    },
    checkbox: {
      appearance: 'none' as const,
      width: 16,
      height: 16,
      borderRadius: 4,
      border: `1px solid ${themeColors.neutralLighter}`,
      background: themeColors.white,
      cursor: 'pointer',
      position: 'relative' as const,
      margin: 0,
    },
    forgotPassword: {
      color: themeColors.primaryMid,
      fontSize: '0.8125rem',
      textDecoration: 'none',
      cursor: 'pointer',
      fontFamily: fontFamilies.label,
      '&:hover': {
        color: themeColors.primary,
        textDecoration: 'underline',
      },
    },
    submitButtonPrimary: {
      backgroundColor: themeColors.secondary,
      border: `1px solid ${themeColors.secondary}`,
      color: themeColors.white,
      padding: '12px',
      borderRadius: '10px',
      fontFamily: fontFamilies.label,
      fontSize: '0.875rem',
      fontWeight: 600,
      letterSpacing: '0.04em',
      cursor: 'pointer',
      textTransform: 'none' as const,
      transition: 'all 0.2s',
      marginTop: theme.spacing(0.5),
      boxShadow: '0 8px 20px rgba(251, 133, 0, 0.25)',
      '&:hover': {
        backgroundColor: themeColors.secondaryMid,
        borderColor: themeColors.secondaryMid,
        boxShadow: '0 10px 24px rgba(251, 133, 0, 0.3)',
      },
      '&.Mui-disabled': {
        backgroundColor: themeColors.disabledButtonBackground,
        borderColor: themeColors.disabledButtonBackground,
        color: themeColors.disabledButtonText,
        boxShadow: 'none',
      },
    },
    submitButtonSecondary: {
      backgroundColor: 'transparent',
      border: `1px solid ${themeColors.primary}`,
      color: themeColors.primary,
      padding: '12px',
      borderRadius: '10px',
      fontFamily: fontFamilies.label,
      fontSize: '0.875rem',
      fontWeight: 600,
      letterSpacing: '0.04em',
      cursor: 'pointer',
      textTransform: 'none' as const,
      transition: 'all 0.2s',
      marginTop: theme.spacing(1),
      boxShadow: 'none',
      '&:hover': {
        backgroundColor: themeColors.primaryPale,
        borderColor: themeColors.primaryMid,
      },
    },
    footerText: {
      textAlign: 'center' as const,
      color: themeColors.neutralMid,
      fontFamily: fontFamilies.body,
      fontSize: '0.8125rem',
      marginTop: theme.spacing(1),
    },
    linkText: {
      color: themeColors.secondary,
      cursor: 'pointer',
      marginLeft: theme.spacing(0.5),
      fontWeight: 600,
      fontFamily: fontFamilies.label,
      '&:hover': {
        color: themeColors.secondaryDark,
        textDecoration: 'underline',
      },
    },
    poweredBy: {
      position: 'absolute' as const,
      bottom: theme.spacing(4),
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignCenter,
      color: themeColors.neutralMid,
      fontSize: '0.75rem',
      zIndex: 2,
      [theme.breakpoints.down('sm')]: {
        bottom: theme.spacing(2),
      },
    },
  };
};
