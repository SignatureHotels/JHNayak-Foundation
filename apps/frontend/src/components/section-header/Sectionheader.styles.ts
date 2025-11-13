import { useTheme } from '@mui/material';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: theme.spacing(6),
    },
  };
};
