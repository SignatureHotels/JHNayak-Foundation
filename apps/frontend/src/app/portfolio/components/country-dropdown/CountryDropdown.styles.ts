import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCountryDropdownStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    button: {
      backgroundColor: themeColors.black,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: theme.spacing(12.5), // 100px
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
        minWidth: theme.spacing(27.5), // 220px
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0),
      },
      '& .MuiList-root': {
        backgroundColor: themeColors.black,
        ...commonStyles.paddingY(0.5),
        ...commonStyles.paddingX(0.75),
      },
    },
    searchContainer: {
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    menuItem: {
      color: themeColors.white,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      ...commonStyles.my(0.25),
      ...commonStyles.mx(0.5),
      ...commonStyles.borderRadius(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&.MuiMenuItem-root': {
        '&::before': {
          display: 'none',
        },
      },
    },
  };
};

