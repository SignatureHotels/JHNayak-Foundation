import { useTheme } from '@mui/material';

export const useAppRouterStyles = () => {
  const theme = useTheme();
  return {
    loadingFallback: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px',
      width: '100%',
    },
  };
};

