import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const usePortfolioPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    portfolioHeaderContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    deleteButton: {
      color: themeColors.red,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.red, 0.1),
      },
    },
    firstGridContainer: {
      ...commonStyles.paddingTop(3),
    },
    secondGridContainer: {
      ...commonStyles.paddingTop(3),
    },
    gridItemSmall: {
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
    },
    gridItemLarge: {
      height: theme.spacing(75), // 600px = 75 * 8px
    },
  };
};

