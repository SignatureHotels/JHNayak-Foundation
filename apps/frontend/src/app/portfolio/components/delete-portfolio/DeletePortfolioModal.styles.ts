import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDeletePortfolioModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  const borderRadius = commonStyles.borderRadius(2).borderRadius;
  const borderColor = `1px solid ${alpha(themeColors.white, 0.1)}`;

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      borderRadius,
      padding: 0,
      overflow: 'hidden',
      border: borderColor,
    },
    dialogContent: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(3),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      ...commonStyles.mb(2),
    },
    warningText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      lineHeight: 1.5,
    },
    dialogActions: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(2),
      ...commonStyles.flexRowGap(1.5),
      justifyContent: 'flex-end' as const,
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
    deleteButton: {
      backgroundColor: themeColors.red,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      minWidth: '160px',
      ...commonStyles.flexRowGap(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.red, 0.8),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    headerContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
  };
};

