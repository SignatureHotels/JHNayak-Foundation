import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioAnalysisStyles = () => {
  const theme = useTheme();
  return {
    root: {
      backgroundColor: themeColors.black,
      padding: theme.spacing(2),
      borderRadius: theme.shape.borderRadius,
    },
  };
};
