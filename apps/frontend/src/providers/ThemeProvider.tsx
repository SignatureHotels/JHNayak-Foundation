import { ReactNode } from 'react';
import { theme } from '../theme';
import { ThemeProvider as MuiThemeProvider } from '@mui/material';

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  return <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>;
};
