import { Components, CssVarsTheme, Theme } from '@mui/material';
import { themeColors } from '../palette';
import { fontFamilies } from '../../assets/styles/commonStyles';

declare module '@mui/material/Chip' {
  interface ChipPropsColorOverrides {
    greyChip: true;
    gainChip: true;
    neutralChip: true;
    lossChip: true;
    flagChip: true;
    primaryChip: true;
    secondaryChip: true;
    tertiaryChip: true;
  }
}

export const muiChip: Components<
  Omit<Theme, 'palette' | 'components'> & CssVarsTheme
>['MuiChip'] = {
  styleOverrides: {
    root: {
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      borderRadius: 999,
    },
    icon: {
      color: 'inherit',
    },
  },
  variants: [
    {
      props: {
        color: 'primaryChip',
        variant: 'filled',
      },
      style: {
        backgroundColor: themeColors.primary,
        color: themeColors.white,
        border: 'none',
        '& .MuiChip-icon': {
          color: themeColors.white,
        },
      },
    },
    {
      props: {
        color: 'secondaryChip',
        variant: 'filled',
      },
      style: {
        backgroundColor: themeColors.secondary,
        color: themeColors.white,
        border: 'none',
        '& .MuiChip-icon': {
          color: themeColors.white,
        },
      },
    },
    {
      props: {
        color: 'tertiaryChip',
        variant: 'filled',
      },
      style: {
        backgroundColor: themeColors.tertiary,
        color: themeColors.neutral,
        border: 'none',
        '& .MuiChip-icon': {
          color: themeColors.neutral,
        },
      },
    },
    {
      props: {
        color: 'gainChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: themeColors.primaryPale,
        borderColor: themeColors.primaryLight,
        borderWidth: '1px',
        color: themeColors.primary,
      },
    },
    {
      props: {
        color: 'neutralChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: themeColors.neutralPale,
        borderColor: themeColors.neutralLighter,
        borderWidth: '1px',
        color: themeColors.neutral,
      },
    },
    {
      props: {
        color: 'lossChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: '#FDECEA',
        borderColor: themeColors.red,
        borderWidth: '1px',
        color: themeColors.red,
      },
    },
    {
      props: {
        color: 'flagChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: themeColors.secondaryPale,
        borderColor: themeColors.secondaryLight,
        borderWidth: '1px',
        color: themeColors.secondaryDark,
      },
    },
    {
      props: {
        color: 'greyChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: themeColors.neutralPale,
        borderColor: themeColors.neutralLighter,
        borderWidth: '1px',
        color: themeColors.neutralMid,
      },
    },
  ],
};
