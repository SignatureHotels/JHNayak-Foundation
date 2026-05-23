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
            marginLeft: '12px',
            '&:hover': {
                backgroundColor: 'rgba(45, 202, 255, 0.2)',
            },
        },
        exportButton: {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            color: themeColors.white,
            border: `1px solid ${themeColors.grey3}`,
            textTransform: 'none',
            marginLeft: 'auto',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderColor: themeColors.white,
            },
            [theme.breakpoints.down('sm')]: {
                marginLeft: 0,
            }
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
            [theme.breakpoints.down('sm')]: {
                gridTemplateColumns: '1fr',
                gap: theme.spacing(2),
            }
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
        deleteButton: {
            borderColor: themeColors.red,
            color: themeColors.red,
            textTransform: 'none',
            '&:hover': {
                borderColor: themeColors.red,
                backgroundColor: 'rgba(246, 60, 107, 0.1)',
            },
            '&.Mui-disabled': {
                opacity: 0.5,
                borderColor: themeColors.grey3,
                color: themeColors.grey3
            }
        },

        // Modal Styles
        dialogPaper: {
            backgroundColor: themeColors.black,
            backgroundImage: 'none', // Remove MUI elevation overlay
            border: `1px solid ${themeColors.grey3}`,
            borderRadius: theme.shape.borderRadius,
            padding: theme.spacing(2),
            width: '100%',
            [theme.breakpoints.down('sm')]: {
                margin: theme.spacing(2),
                padding: theme.spacing(1),
            }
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
        },
        submitButton: {
            backgroundColor: 'rgba(45, 202, 255, 0.1)',
            color: themeColors.primaryButtonText,
            border: `1px solid ${themeColors.primaryButtonBackground}`,
            textTransform: 'none',
            '&:hover': {
                backgroundColor: 'rgba(45, 202, 255, 0.2)',
            },
            '&.Mui-disabled': {
                opacity: 0.5,
                borderColor: themeColors.grey3,
                color: themeColors.grey3
            }
        },
        searchContainer: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: `1px solid ${themeColors.grey3}`,
            borderRadius: theme.shape.borderRadius,
            padding: theme.spacing(0.5, 1.5),
            width: '280px',
            '&:focus-within': {
                borderColor: themeColors.primaryButtonBackground,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
            }
        },
        searchInput: {
            backgroundColor: 'transparent',
            border: 'none',
            color: themeColors.white,
            padding: theme.spacing(0.5, 1),
            width: '100%',
            outline: 'none',
            fontSize: '0.875rem',
            '&::placeholder': {
                color: themeColors.textSecondary,
                opacity: 0.7,
            }
        },
        userTableContainer: {
            width: '100%',
            maxHeight: '400px',
            minHeight: '200px',
            overflowX: 'auto',
            overflowY: 'auto',
            border: `1px solid ${themeColors.grey3}`,
            borderRadius: theme.shape.borderRadius,
            backgroundColor: themeColors.black,
            // Custom transparent scrollbar
            '&::-webkit-scrollbar': {
                width: '6px',
                height: '6px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
                background: 'rgba(255, 255, 255, 0.2)',
            },
            // For Firefox
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(255, 255, 255, 0.1) transparent',
        },
        userTable: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: 800,
            '& th': {
                position: 'sticky',
                top: 0,
                backgroundColor: themeColors.black,
                zIndex: 1,
                textAlign: 'left',
                padding: theme.spacing(2),
                color: themeColors.textSecondary,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                borderBottom: `1px solid ${themeColors.grey3}`,
                fontWeight: 700,
                letterSpacing: '0.05em',
            },
            '& td': {
                padding: theme.spacing(2),
                color: themeColors.white,
                fontSize: '0.875rem',
                borderBottom: `1px solid ${themeColors.grey3}`,
                verticalAlign: 'middle',
            },
            '& tr:last-child td': {
                borderBottom: 'none',
            },
            '& tr:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
            }
        },
        roleChip: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: theme.spacing(0.5, 1.5),
            borderRadius: 16,
            fontSize: '0.75rem',
            textAlign: 'center',
            minWidth: 90,
            textTransform: 'capitalize',
            fontWeight: 500,
        },
        adminChip: {
            backgroundColor: 'rgba(45, 202, 255, 0.1)',
            color: themeColors.primaryButtonBackground,
            border: `1px solid ${themeColors.primaryButtonBackground}`,
        },
        userChip: {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            color: themeColors.textSecondary,
            border: `1px solid ${themeColors.grey3}`,
        },
        marketChip: {
            display: 'inline-flex',
            alignItems: 'center',
            padding: theme.spacing(0.25, 1),
            borderRadius: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            color: themeColors.white,
            fontSize: '0.7rem',
            border: `1px solid ${themeColors.grey3}`,
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
            }
        },
        actionIconButton: {
            padding: theme.spacing(0.5),
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
            }
        }
    };
};
