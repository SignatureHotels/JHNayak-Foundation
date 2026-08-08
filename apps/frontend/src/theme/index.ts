import { createTheme } from '@mui/material/styles';
import { muiButton } from '../theme/components/mui-button';
import { muiChip } from '../theme/components/mui-chip';
import { themeColors } from './palette';
import { typography } from './typography';

declare module '@mui/material/styles' {
  interface Palette {
    greenText: Palette['primary'];
    redText: Palette['primary'];
    whiteText: Palette['primary'];
    warningText: Palette['primary'];
    primaryText: Palette['primary'];
    secondaryText: Palette['primary'];
    primaryButton: Palette['primary'];
    secondaryButton: Palette['primary'];
    disabledButton: Palette['primary'];
  }

  interface PaletteOptions {
    greenText?: PaletteOptions['primary'];
    redText?: PaletteOptions['primary'];
    whiteText?: PaletteOptions['primary'];
    warningText?: PaletteOptions['primary'];
    primaryText?: PaletteOptions['primary'];
    secondaryText?: PaletteOptions['primary'];
    primaryButton?: PaletteOptions['primary'];
    secondaryButton?: PaletteOptions['primary'];
    disabledButton?: PaletteOptions['primary'];
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsColorOverrides {
    greenText: true;
    redText: true;
    whiteText: true;
    warningText: true;
    primaryText: true;
    secondaryText: true;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    fairButton: true;
    primaryButton: true;
    secondaryButton: true;
  }
}

export const theme = createTheme({
  shape: {
    borderRadius: 3,
  },

  palette: {
    mode: 'light',
    primary: {
      main: themeColors.primary,
      light: themeColors.primaryLight,
      dark: themeColors.primaryDark,
      contrastText: themeColors.white,
    },
    secondary: {
      main: themeColors.secondary,
      light: themeColors.secondaryLight,
      dark: themeColors.secondaryDark,
      contrastText: themeColors.white,
    },
    warning: {
      main: themeColors.tertiary,
      light: themeColors.tertiaryLight,
      dark: themeColors.tertiaryDark,
      contrastText: themeColors.neutral,
    },
    error: {
      main: themeColors.red,
      contrastText: themeColors.white,
    },
    grey: {
      700: themeColors.neutral,
      600: themeColors.neutralMid,
      500: themeColors.neutralLight,
      400: themeColors.neutralLighter,
      100: themeColors.neutralPale,
    },
    background: {
      default: themeColors.pageBackground,
      paper: themeColors.pageBackground,
    },
    greenText: {
      main: themeColors.green,
      contrastText: themeColors.green,
    },
    redText: {
      main: themeColors.red,
      contrastText: themeColors.red,
    },
    whiteText: {
      main: '#FFFFFF',
      contrastText: '#FFFFFF',
    },
    warningText: {
      main: themeColors.warning,
      contrastText: themeColors.warning,
    },
    text: {
      primary: themeColors.primaryText,
      secondary: themeColors.textSecondary,
    },
    primaryText: {
      main: themeColors.primaryText,
      contrastText: themeColors.primaryText,
    },
    secondaryText: {
      main: themeColors.secondaryText,
      contrastText: themeColors.secondaryText,
    },
    primaryButton: {
      main: themeColors.primaryButtonBackground,
      contrastText: themeColors.primaryButtonText,
    },
    secondaryButton: {
      main: themeColors.secondaryButtonBackground,
      contrastText: themeColors.secondaryButtonText,
    },
    disabledButton: {
      main: themeColors.disabledButtonBackground,
      contrastText: themeColors.disabledButtonText,
    },
  },
  spacing: (factor: number) => `${factor * 8}px`,
  typography: typography,
  components: {
    MuiButton: muiButton,
    MuiChip: muiChip,
  },
});
