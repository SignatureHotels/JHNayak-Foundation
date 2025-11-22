import { Components, CssVarsTheme, Theme, alpha } from '@mui/material';
import { themeColors } from '../palette';

export const muiButton: Components<
  Omit<Theme, 'palette' | 'components'> & CssVarsTheme
>['MuiButton'] = {
  styleOverrides: {
    root: {
      '&.Mui-disabled': {
        backgroundColor: themeColors.disabledButtonBackground,
        color: themeColors.disabledButtonText,
      },
    },
  },
  variants: [
    {
      props: {
        color: 'fairButton',
      },
      style: {
        color: themeColors.white,
      },
    },
    {
      props: {
        variant: 'contained',
        color: 'primary',
      },
      style: {
        backgroundColor: alpha(themeColors.primaryButtonBackground, 0.05),
        color: themeColors.primaryButtonText,
        border: `1px solid ${alpha(themeColors.primaryButtonBackground, 0.2)}`,
      },
    },
    {
      props: {
        variant: 'contained',
        color: 'secondary',
      },
      style: {
        backgroundColor: themeColors.secondaryButtonBackground,
        color: themeColors.primaryText,
        border: `1px solid ${themeColors.secondaryButtonBorder}`,
      },
    },
  ],
};
