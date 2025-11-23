import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';

export const useCardLayoutStyles = (
  variant: 'black' | 'grey',
  width?: number,
  margin?: {
    marginTop?: number;
    marginBottom?: number;
  }
) => {
  const theme = useTheme();
  return {
    root: {
      backgroundColor:
        variant === 'black' ? themeColors.black : themeColors.grey1,
      borderRadius: theme.shape.borderRadius,
      padding: theme.spacing(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: width ? theme.spacing(width) : '100%',
      boxSizing: 'border-box',
      
    },
  };
};
