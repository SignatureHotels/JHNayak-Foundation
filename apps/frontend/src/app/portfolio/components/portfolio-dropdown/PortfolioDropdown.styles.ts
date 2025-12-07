import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioDropdownStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    button: {
      backgroundColor: themeColors.black,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: theme.spacing(15), // 120px
      '&:hover': {
        backgroundColor: themeColors.black,
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
        fontSize: theme.typography.h5.fontSize,
      },
    },
    menu: {
      '& .MuiPaper-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.borderRadius(1),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        boxShadow: 'none',
        ...commonStyles.mt(0.5),
        minWidth: theme.spacing(25), // 200px
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0),
      },
      '& .MuiList-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0.75),
      },
    },
    menuItem: (isSelected: boolean) => ({
      color: themeColors.white,
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.my(0.25),
      ...commonStyles.mx(0.5),
      ...commonStyles.borderRadius(0.5),
      backgroundColor: isSelected
        ? alpha(themeColors.white, 0.08)
        : 'transparent',
      '&:hover': {
        backgroundColor: isSelected
          ? alpha(themeColors.white, 0.12)
          : alpha(themeColors.white, 0.05),
      },
      '&.MuiMenuItem-root': {
        '&::before': {
          display: 'none',
        },
      },
    }),
    menuItemContent: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    checkIcon: {
      marginLeft: 'auto',
    },
  };
};

