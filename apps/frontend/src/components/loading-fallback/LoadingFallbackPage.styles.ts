import { useTheme } from '@mui/material';

export const useLoadingFallbackPageStyles = () => {
  const theme = useTheme();

  return {
    container: (minHeight: string | number) => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: minHeight,
      width: '100%',
    }),
  };
};

