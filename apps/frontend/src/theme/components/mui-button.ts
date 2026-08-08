import { Components, CssVarsTheme, Theme } from '@mui/material';
import { themeColors } from '../palette';
import { fontFamilies } from '../../assets/styles/commonStyles';

export const muiButton: Components<
  Omit<Theme, 'palette' | 'components'> & CssVarsTheme
>['MuiButton'] = {
  defaultProps: {
    disableElevation: true,
  },
  styleOverrides: {
    root: {
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      textTransform: 'none',
      borderRadius: 8,
      '&.Mui-disabled': {
        backgroundColor: themeColors.disabledButtonBackground,
        color: themeColors.disabledButtonText,
        borderColor: themeColors.disabledButtonBackground,
      },
    },
  },
  variants: [
    {
      props: {
        variant: 'contained',
        color: 'primary',
      },
      style: {
        backgroundColor: themeColors.primaryButtonBackground,
        color: themeColors.primaryButtonText,
        border: `1px solid ${themeColors.primaryButtonBackground}`,
        '&:hover': {
          backgroundColor: themeColors.primaryMid,
          borderColor: themeColors.primaryMid,
        },
      },
    },
    {
      props: {
        variant: 'contained',
        color: 'secondary',
      },
      style: {
        backgroundColor: themeColors.secondaryButtonBackground,
        color: themeColors.secondaryButtonText,
        border: `1px solid ${themeColors.secondaryButtonBorder}`,
        '&:hover': {
          backgroundColor: themeColors.neutralPale,
          borderColor: themeColors.neutralLighter,
        },
      },
    },
    {
      props: {
        variant: 'contained',
        color: 'fairButton',
      },
      style: {
        backgroundColor: themeColors.invertedButtonBackground,
        color: themeColors.invertedButtonText,
        border: `1px solid ${themeColors.invertedButtonBackground}`,
        '&:hover': {
          backgroundColor: themeColors.neutralMid,
          borderColor: themeColors.neutralMid,
        },
      },
    },
    {
      props: {
        variant: 'outlined',
        color: 'primary',
      },
      style: {
        backgroundColor: themeColors.white,
        color: themeColors.outlinedButtonText,
        border: `1px solid ${themeColors.outlinedButtonBorder}`,
        '&:hover': {
          backgroundColor: themeColors.neutralPale,
          borderColor: themeColors.outlinedButtonBorder,
        },
      },
    },
  ],
};
