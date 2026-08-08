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
      width: '100%',
      maxWidth: '100%',
      marginLeft: 'auto',
      marginRight: 'auto',
      boxSizing: 'border-box' as const,
      paddingLeft: theme.spacing(3),
      paddingRight: theme.spacing(3),
      paddingTop: theme.spacing(paddingTop),
      paddingBottom: theme.spacing(paddingBottom),
      overflow: overflowVisible ? 'visible' : 'hidden',
      [theme.breakpoints.down('sm')]: {
        paddingLeft: theme.spacing(2),
        paddingRight: theme.spacing(2),
      },
      ...(hFull && {
        height: '100%',
      }),
    }),
  };
};
