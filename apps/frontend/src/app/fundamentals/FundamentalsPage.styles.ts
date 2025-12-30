import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useFundamentalsPageStyles = () => {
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
    cardsWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    chartsWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    bottomSection: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      alignItems: 'flex-start',
      ...commonStyles.mt(2),
      [theme.breakpoints.down('lg')]: {
        ...commonStyles.flexColumnGap(2),
        flexDirection: 'column' as const,
      },
    },
    earningsOutlookWrapper: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(2),
      [theme.breakpoints.down('lg')]: {
        width: '100%',
      },
    },
    rightSection: {
      flex: 1,
      minWidth: 0,
      [theme.breakpoints.down('lg')]: {
        width: '100%',
      },
    },
    analysisSection: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(2),
      [theme.breakpoints.down('lg')]: {
        ...commonStyles.flexColumnGap(2),
        flexDirection: 'column' as const,
      },
    },
    analysisLeft: {
      flex: 1,
      minWidth: 0,
      [theme.breakpoints.down('lg')]: {
        width: '100%',
      },
    },
    analysisRight: {
      flex: 1,
      minWidth: 0,
      [theme.breakpoints.down('lg')]: {
        width: '100%',
      },
    },
  };
};

