import { createTheme } from '@mui/material/styles';
import { themeColors } from './palette';

declare module '@mui/material/styles' {
  interface Palette {
    greenText: Palette['primary'];
    redText: Palette['primary'];
    whiteText: Palette['primary'];
    warningText: Palette['primary'];
  }

  interface PaletteOptions {
    greenText?: PaletteOptions['primary'];
    redText?: PaletteOptions['primary'];
    whiteText?: PaletteOptions['primary'];
    warningText?: PaletteOptions['primary'];
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsColorOverrides {
    greenText: true;
    redText: true;
    whiteText: true;
    warningText: true;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    fairButton: true;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsColorOverrides {
    greyChip: true;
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
  },
  spacing: (factor: number) => `${factor * 8}px`,
  typography: {
    allVariants: {
      fontFamily: 'Golos Text, sans-serif',
      fontWeight: 400,
      fontSize: '16px',
    },
    body1: {
      fontSize: '16px',
      fontWeight: 400,
    },
    body2: {
      fontSize: '14px',
      fontWeight: 400,
    },
    caption: {
      fontSize: '12px',
      fontWeight: 400,
    },
    button: {
      fontSize: '16px',
      fontWeight: 400,
    },
    overline: {
      fontSize: '12px',
      fontWeight: 400,
    },
    subtitle1: {
      fontSize: '16px',
      fontWeight: 400,
    },
    subtitle2: {
      fontSize: '14px',
      fontWeight: 400,
    },
    h1: {
      fontSize: '40px',
      fontWeight: 500,
    },
    h2: {
      fontSize: '32px',
      fontWeight: 500,
    },
    h3: {
      fontSize: '24px',
      fontWeight: 500,
    },
    h4: {
      fontSize: '20px',
      fontWeight: 500,
    },
    h5: {
      fontSize: '18px',
      fontWeight: 500,
    },
    h6: {
      fontSize: '16px',
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      variants: [
        {
          props: {
            color: 'fairButton',
          },
          style: {
            color: '#FFFFFF',
          },
        },
      ],
    },
    MuiChip: {
      variants: [
        {
          props: {
            color: 'greyChip',
          },
          style: {
            backgroundColor: themeColors.grey2,
            borderColor: themeColors.grey3,
            color: themeColors.textSecondary,
          },
        },
      ],
    },
  },
});
