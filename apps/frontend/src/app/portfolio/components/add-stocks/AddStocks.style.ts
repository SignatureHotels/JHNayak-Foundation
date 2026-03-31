import { alpha, Theme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

export const useAddStocksStyles = (theme: Theme) => {
    return {
        modalPaper: {
            backgroundColor: themeColors.grey1,
            color: themeColors.white,
            width: '95%',
            maxWidth: 500,
            maxHeight: '90vh',
            borderRadius: theme.spacing(1),
            display: 'flex',
            flexDirection: 'column' as const,
        },
        modalHeader: {
            padding: theme.spacing(3),
            flexShrink: 0,
            borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        modalTitle: {
            fontSize: '1.25rem',
            fontWeight: 'bold',
        },
        modalContent: {
            padding: theme.spacing(3),
            overflowY: 'auto' as const,
            flexGrow: 1,
            // Custom scrollbar
            '&::-webkit-scrollbar': {
                width: '6px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                background: alpha(themeColors.white, 0.1),
                borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
                background: alpha(themeColors.white, 0.2),
            },
        },
        modalFooter: {
            padding: theme.spacing(2, 3),
            flexShrink: 0,
            borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: theme.spacing(2),
        },
        section: {
            marginBottom: theme.spacing(4),
        },
        sectionHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing(1.5),
        },
        sectionTitle: {
            fontSize: '1rem',
            fontWeight: 'bold',
        },
        sectionSubtitle: {
            fontSize: '0.875rem',
            color: themeColors.textSecondary,
            marginBottom: theme.spacing(2),
        },
        uploadZone: {
            border: `1px dashed ${alpha(themeColors.lightBlue, 0.5)}`,
            borderRadius: theme.spacing(1),
            padding: theme.spacing(4),
            display: 'flex',
            flexDirection: 'column' as const,
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing(1.5),
            cursor: 'pointer',
            backgroundColor: alpha(themeColors.lightBlue, 0.05),
            transition: 'all 0.2s ease',
            '&:hover': {
                backgroundColor: alpha(themeColors.lightBlue, 0.1),
                borderColor: themeColors.lightBlue,
            },
        },
        uploadIcon: {
            color: themeColors.textSecondary,
        },
        uploadText: {
            fontSize: '0.875rem',
            color: themeColors.white,
        },
        uploadSubtext: {
            fontSize: '0.75rem',
            color: themeColors.textSecondary,
        },
        chipContainer: {
            display: 'flex',
            flexWrap: 'wrap' as const,
            gap: 1,
            marginTop: theme.spacing(2),
        },
        stockChip: {
            backgroundColor: alpha(themeColors.textSecondary, 0.2),
            color: themeColors.white,
            '& .MuiChip-deleteIcon': {
                color: themeColors.textSecondary,
                '&:hover': {
                    color: themeColors.white,
                },
            },
        },
        newStockChip: {
            backgroundColor: alpha(themeColors.green, 0.2),
            color: themeColors.green,
            borderColor: themeColors.green,
            border: `1px solid ${themeColors.green}`,
            '& .MuiChip-deleteIcon': {
                color: themeColors.green,
                '&:hover': {
                    color: themeColors.white,
                },
            },
        },
        searchField: {
            '& .MuiOutlinedInput-root': {
                backgroundColor: alpha(themeColors.black, 0.2),
                color: themeColors.white,
                '& fieldset': {
                    borderColor: alpha(themeColors.white, 0.1),
                },
                '&:hover fieldset': {
                    borderColor: alpha(themeColors.white, 0.2),
                },
                '&.Mui-focused fieldset': {
                    borderColor: themeColors.lightBlue,
                },
            },
            '& .MuiInputLabel-root': {
                color: themeColors.textSecondary,
            },
        },
        errorMessage: {
            color: themeColors.red,
            fontSize: '0.75rem',
            marginTop: theme.spacing(1),
        },
        errorAlert: {
            marginTop: theme.spacing(2),
            backgroundColor: alpha(themeColors.red, 0.1),
            color: themeColors.white,
            border: `1px solid ${alpha(themeColors.red, 0.3)}`,
            '& .MuiAlert-icon': {
                color: themeColors.red,
            },
            '& .MuiAlert-message': {
                fontSize: '0.75rem',
                fontWeight: 500,
            },
            '& .MuiAlert-action': {
                paddingTop: 0,
                alignItems: 'center',
            },
        },
        toggleButtonGroup: {
            backgroundColor: alpha(themeColors.black, 0.2),
            width: 'auto',
            height: '28px',
            '& .MuiToggleButton-root': {
                padding: theme.spacing(0, 1.5),
                fontSize: '0.75rem',
                color: themeColors.textSecondary,
                borderColor: alpha(themeColors.white, 0.1),
                borderWidth: '1px',
                textTransform: 'none' as const,
                '&.Mui-selected': {
                    color: themeColors.white,
                    backgroundColor: alpha(themeColors.lightBlue, 0.2),
                    borderColor: themeColors.lightBlue,
                    '&:hover': {
                        backgroundColor: alpha(themeColors.lightBlue, 0.3),
                    },
                },
                '&:not(.Mui-selected)': {
                    '&:hover': {
                        backgroundColor: alpha(themeColors.white, 0.05),
                    },
                },
            },
        },
    };
};
