import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useNewPortfolioModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      padding: 0,
      overflow: 'hidden',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    cardLayout: {
      padding: 0,
      ...commonStyles.borderRadius(2),
      backgroundColor: themeColors.black,
    },
    dialogTitle: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingTop(3),
      ...commonStyles.paddingBottom(2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    dialogContent: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(3),
      overflowY: 'auto',
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      ...commonStyles.mb(3),
    },
    formContainer: {
      ...commonStyles.flexColumnGap(2.5),
    },
    dialogActions: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingTop(2),
      ...commonStyles.paddingBottom(3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexRowGap(1.5),
    },
    cancelButton: {
      backgroundColor: themeColors.secondaryButtonBackground,
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      '&:hover': {
        backgroundColor: themeColors.secondaryButtonBackground,
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
    },
    createButton: {
      backgroundColor: 'transparent',
      color: themeColors.lightBlue,
      border: `1px solid ${themeColors.lightBlue}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      minWidth: theme.spacing(17.5), // 140px
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    },
    section: {
      marginBottom: theme.spacing(3),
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
      color: themeColors.white,
    },
    sectionSubtitle: {
      fontSize: '0.875rem',
      color: themeColors.textSecondary,
      marginBottom: theme.spacing(2),
    },
    inputField: {
      width: '100%',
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
    },
    chipContainer: {
      display: 'flex',
      flexWrap: 'wrap' as const,
      gap: 1,
      marginTop: theme.spacing(2),
    },
    stockChip: {
      backgroundColor: alpha(themeColors.white, 0.1),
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
        color: alpha(themeColors.white, 0.5),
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

export const useFormFieldStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    fieldWrapper: {
      ...commonStyles.flexColumnGap(1),
    },
    label: {
      color: themeColors.white,
    },
    textField: {
      '& .MuiInputLabel-root': {
        display: 'none',
      },
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(1),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
    },
    input: {
      color: themeColors.white,
      '&::placeholder': {
        color: alpha(themeColors.white, 0.5),
        opacity: 1,
      },
    },
  };
};
