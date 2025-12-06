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
