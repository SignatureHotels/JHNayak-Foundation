import { useTheme } from '@mui/material';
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
      border: `1px solid ${themeColors.grey3}`,
      width: width ? theme.spacing(width) : '100%',
      boxSizing: 'border-box',
      // marginTop: margin?.marginTop
      //   ? theme.spacing(margin?.marginTop)
      //   : undefined,
      // marginBottom: margin?.marginBottom
      //   ? theme.spacing(margin?.marginBottom)
      //   : undefined,
    },
  };
};
