import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useProfileSettingsStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        container: {
            padding: theme.spacing(3, 0),
        },
        header: {
            ...commonStyles.flexRowGap(2),
            ...commonStyles.flexAlignCenter,
            marginBottom: theme.spacing(3),
        },
        backButton: {
            color: themeColors.white,
            padding: 0,
        },
        pageTitle: {
            color: themeColors.white,
            fontWeight: 600,
        },
        pageSubtitle: {
            color: themeColors.textSecondary,
        },
        saveButton: {
            backgroundColor: 'rgba(45, 202, 255, 0.1)',
            color: themeColors.primaryButtonText,
            border: `1px solid ${themeColors.primaryButtonBackground}`,
            textTransform: 'none',
            marginLeft: 'auto',
            '&:hover': {
                backgroundColor: 'rgba(45, 202, 255, 0.2)',
            },
        },
        sectionCard: {
            backgroundColor: themeColors.black,
            borderRadius: theme.shape.borderRadius,
            padding: theme.spacing(3),
            marginBottom: theme.spacing(3),
            border: `1px solid ${themeColors.grey3}`, // using grey3 as border
        },
        profileHeaderContent: {
            ...commonStyles.flexRowGap(3),
            ...commonStyles.flexAlignCenter,
            width: '100%',
        },
        avatar: {
            width: 80,
            height: 80,
            border: `2px solid ${themeColors.grey3}`,
        },
        profileInfo: {
            flex: 1,
        },
        completionSection: {
            width: '400px',
            maxWidth: '100%',
        },
        completionHeader: {
            ...commonStyles.flexRowGap(0),
            ...commonStyles.flexJustifyBetween,
            marginBottom: theme.spacing(1),
        },
        progressBarContainer: {
            height: 8,
            backgroundColor: themeColors.grey1, // Darker track
            borderRadius: 4,
            overflow: 'hidden',
        },
        progressBarFill: {
            height: '100%',
            backgroundColor: themeColors.green,
            width: '100%', // Mocking 100%
            borderRadius: 4,
        },
        sectionTitle: {
            color: themeColors.white,
            fontWeight: 600,
            marginBottom: theme.spacing(0.5),
        },
        sectionSubtitle: {
            color: themeColors.textSecondary,
            marginBottom: theme.spacing(3),
        },
        formGrid: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: theme.spacing(3),
        },
        inputGroup: {
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing(1),
        },
        inputLabel: {
            color: themeColors.textSecondary,
            marginBottom: theme.spacing(0.5),
        },
        inputField: {
            backgroundColor: themeColors.black, // Darker input bg
            border: `1px solid ${themeColors.grey3}`,
            borderRadius: theme.shape.borderRadius,
            padding: theme.spacing(1.5),
            color: themeColors.white,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing(1),
            '& input': {
                backgroundColor: 'transparent',
                border: 'none',
                color: themeColors.white,
                width: '100%',
                outline: 'none',
                fontSize: '1rem',
            },
        },
        updateButton: {
            width: 'fit-content',
            textTransform: 'none',
            backgroundColor: themeColors.secondaryButtonBackground,
            color: themeColors.textSecondary,
            border: `1px solid ${themeColors.secondaryButtonBorder}`,
            marginTop: theme.spacing(2),
            '&:hover': {
                backgroundColor: themeColors.grey3,
            }
        },
        logoutButton: {
            borderColor: themeColors.red,
            color: themeColors.red,
            textTransform: 'none',
            marginLeft: 'auto',
            display: 'flex',
            gap: theme.spacing(1),
            '&:hover': {
                borderColor: themeColors.red,
                backgroundColor: 'rgba(246, 60, 107, 0.1)',
            }
        },

        // Modal Styles
        dialogPaper: {
            backgroundColor: themeColors.black,
            backgroundImage: 'none', // Remove MUI elevation overlay
            border: `1px solid ${themeColors.grey3}`,
            borderRadius: theme.shape.borderRadius,
            padding: theme.spacing(2),
            maxWidth: 400,
        },
        dialogTitle: {
            color: themeColors.white,
            fontWeight: 600,
            padding: 0,
            marginBottom: theme.spacing(1),
        },
        dialogContentText: {
            color: themeColors.textSecondary,
            fontSize: '0.875rem',
        },
        dialogActions: {
            padding: 0,
            marginTop: theme.spacing(3),
            gap: theme.spacing(1),
        },
        cancelButton: {
            color: themeColors.white,
            borderColor: themeColors.secondaryButtonBorder,
            backgroundColor: themeColors.black,
            textTransform: 'none',
            '&:hover': {
                backgroundColor: themeColors.black,
                borderColor: themeColors.white,
            }
        },
        confirmButton: {
            backgroundColor: themeColors.red,
            color: themeColors.white,
            textTransform: 'none',
            '&:hover': {
                backgroundColor: themeColors.red,
            },
        }
    };
};
