import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import loginBg from '../../assets/login.png';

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
            backgroundImage: `url(${loginBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            position: 'relative' as const,
            overflow: 'hidden',
        },
        // Logo styles kept for potential future use or if user re-adds it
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
        // Styles to pass to CardLayout sx
        card: {
            maxWidth: 440,
            boxShadow: '0px 24px 48px rgba(0, 0, 0, 0.4)',
            ...commonStyles.flexColumnGap(3),
            zIndex: 2,
            margin: theme.spacing(2),
            padding: theme.spacing(5), // Override default CardLayout padding
            [theme.breakpoints.down('sm')]: {
                padding: theme.spacing(3),
            },
            // Background and border are handled by CardLayout variant="black"
        },
        title: {
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            fontSize: '28px',
            color: themeColors.white,
            marginBottom: theme.spacing(1),
        },
        subtitle: {
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            color: themeColors.textSecondary,
            marginBottom: theme.spacing(2),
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
        },
        inputLabel: {
            color: themeColors.primaryButtonText,
            fontSize: '13px',
            fontWeight: 500,
            fontFamily: 'Inter, sans-serif',
        },
        inputWrapper: {
            position: 'relative' as const,
            display: 'flex',
            alignItems: 'center',
        },
        input: {
            width: '100%',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            background: 'rgba(255, 255, 255, 0.03)',
            color: themeColors.white,
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s ease',
            fontFamily: 'Inter, sans-serif',
        },
        passwordToggle: {
            position: 'absolute' as const,
            right: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            cursor: 'pointer',
            color: themeColors.textSecondary,
            background: 'none',
            border: 'none',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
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
            color: themeColors.textSecondary,
            fontSize: '13px',
            cursor: 'pointer',
            userSelect: 'none' as const,
        },
        checkbox: {
            appearance: 'none' as const,
            width: 16,
            height: 16,
            borderRadius: 4,
            border: `1px solid rgba(255, 255, 255, 0.3)`,
            background: 'transparent',
            cursor: 'pointer',
            position: 'relative' as const,
            margin: 0,
        },
        forgotPassword: {
            color: themeColors.white,
            fontSize: '13px',
            textDecoration: 'none',
            cursor: 'pointer',
        },
        submitButtonPrimary: {
            background: `linear-gradient(135deg, ${themeColors.primaryButtonBackground} 0%, #3B82F6 100%)`,
            border: 'none',
            color: themeColors.white,
            padding: '12px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            textTransform: 'none' as const,
            transition: 'all 0.2s',
            marginTop: theme.spacing(0.5),
            boxShadow: `0 4px 12px rgba(6, 182, 212, 0.25)`,
            '&:hover': {
                opacity: 0.9,
                transform: 'translateY(-1px)',
                boxShadow: `0 6px 16px rgba(6, 182, 212, 0.35)`,
            },
        },
        footerText: {
            textAlign: 'center' as const,
            color: themeColors.textSecondary,
            fontSize: '13px',
            marginTop: theme.spacing(1),
        },
        linkText: {
            color: themeColors.primaryButtonText,
            cursor: 'pointer',
            marginLeft: theme.spacing(0.5),
            fontWeight: 500,
        },
        poweredBy: {
            position: 'absolute' as const,
            bottom: theme.spacing(4),
            ...commonStyles.flexColumnGap(1),
            ...commonStyles.flexAlignCenter,
            color: themeColors.textSecondary,
            fontSize: '12px',
            zIndex: 2,
            [theme.breakpoints.down('sm')]: {
                bottom: theme.spacing(2),
            },
        },
    };
};
