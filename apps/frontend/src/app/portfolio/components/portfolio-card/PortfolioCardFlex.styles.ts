import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const usePortfolioCardFlexStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    gridContainer: {
      ...commonStyles.mt(3),
    },
    subtextText: {
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

