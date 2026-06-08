import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useTechnicalIndicatorPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      paddingTop: theme.spacing(1),
      paddingBottom: theme.spacing(1),
      paddingLeft: theme.spacing(0.5),
      paddingRight: theme.spacing(0.5),
      overflowX: 'hidden' as const,
      [theme.breakpoints.up('md')]: {
        paddingLeft: theme.spacing(1.5),
        paddingRight: theme.spacing(1.5),
      },
      [theme.breakpoints.up('lg')]: {
        paddingLeft: theme.spacing(2),
        paddingRight: theme.spacing(2),
      },
      [theme.breakpoints.up('xl')]: {
        paddingLeft: theme.spacing(2),
        paddingRight: theme.spacing(2),
      },
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
      paddingTop: theme.spacing(2),
    },
    pageContentWrapper: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
    },
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
  };
};
