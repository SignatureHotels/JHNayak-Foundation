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
    mode: 'dark',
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
      contrastText: themeColors.primaryText,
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
