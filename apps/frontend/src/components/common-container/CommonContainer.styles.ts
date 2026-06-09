import { useTheme } from '@mui/material';

export const useCommonContainerStyles = () => {
  const theme = useTheme();

  return {
    root: (
      paddingTop: number,
      paddingBottom: number,
      hFull: boolean,
      overflowVisible: boolean
    ) => ({
      padding: theme.spacing(0, 3),
      [theme.breakpoints.down('sm')]: {
        padding: theme.spacing(0, 2),
      },
      width: '100%',
      boxSizing: 'border-box',
      overflow: overflowVisible ? 'visible' : 'hidden',
      paddingTop: theme.spacing(paddingTop),
      paddingBottom: theme.spacing(paddingBottom),

      ...(hFull && {
        height: '100%',
      }),
    }),
  };
};
