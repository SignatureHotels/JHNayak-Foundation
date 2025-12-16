import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useInsightsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingTop(1),
      ...commonStyles.paddingBottom(1),
      width: '100%',
      overflowX: 'hidden' as const,
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
      maxWidth: '100%',
      ...commonStyles.paddingTop(2),
      paddingLeft: theme.spacing(0.5),
      paddingRight: theme.spacing(0.5),
      [theme.breakpoints.down('lg')]: {
        paddingLeft: theme.spacing(1.5),
        paddingRight: theme.spacing(1.5),
      },
      [theme.breakpoints.down('md')]: {
        paddingLeft: theme.spacing(1),
        paddingRight: theme.spacing(1),
      },
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(2),
      alignItems: 'flex-start',
      width: '100%',
      ...commonStyles.paddingTop(2),
      [theme.breakpoints.down('xl')]: {
        gap: theme.spacing(1.5),
      },
      [theme.breakpoints.down('lg')]: {
        flexDirection: 'column' as const,
        gap: theme.spacing(2),
      },
      [theme.breakpoints.down('md')]: {
        gap: theme.spacing(1.5),
        ...commonStyles.paddingTop(1.5),
      },
    },
    stockInsightsWrapper: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      width: '100%',
      [theme.breakpoints.down('lg')]: {
        width: '100%',
        flex: 'none',
      },
    },
    rightSidebar: {
      ...commonStyles.flexColumnGap(0.5),
      width: '100%',
      minWidth: theme.spacing(40),
      maxWidth: theme.spacing(47.5),
      flexShrink: 0,
      [theme.breakpoints.down('xl')]: {
        minWidth: theme.spacing(36),
        maxWidth: theme.spacing(42),
      },
      [theme.breakpoints.down('lg')]: {
        width: '100%',
        minWidth: '100%',
        maxWidth: '100%',
        flexShrink: 1,
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.flexColumnGap(1),
      },
    },
  };
};

