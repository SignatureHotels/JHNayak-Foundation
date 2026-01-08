import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useChartRoomListeningStyles = () => {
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
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      flex: 1,
      minHeight: 0,
      ...commonStyles.paddingTop(2),
      [theme.breakpoints.down('xl')]: {
        gap: theme.spacing(2),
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
    rightContent: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      width: '100%',
      [theme.breakpoints.down('lg')]: {
        ...commonStyles.flexColumnGap(2),
        width: '100%',
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.flexColumnGap(1.5),
      },
    },
    bottomRightContent: {
      ...commonStyles.flexColumnGap(3),
      ...commonStyles.flexAlignStart,
      width: '100%',
      [theme.breakpoints.down('lg')]: {
        ...commonStyles.flexColumnGap(2),
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.flexColumnGap(1.5),
      },
    },
    topRow: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      width: '100%',
      justifyContent: 'space-between',
      [theme.breakpoints.down('xl')]: {
        gap: theme.spacing(2),
      },
      [theme.breakpoints.down('lg')]: {
        flexDirection: 'column' as const,
        gap: theme.spacing(2),
        justifyContent: 'flex-start',
      },
      [theme.breakpoints.down('md')]: {
        gap: theme.spacing(1.5),
      },
    },
    leftColumn: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minWidth: 0,
      width: '100%',
      [theme.breakpoints.down('lg')]: {
        ...commonStyles.flexColumnGap(2),
        width: '100%',
        flex: 'none',
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.flexColumnGap(1.5),
      },
    },
    rightColumn: {
      ...commonStyles.flexColumnGap(3),
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'stretch', // Ensure children fill the width
      width: theme.spacing(42.375), // Fixed width from ActiveChartBox/Alerts
      flexShrink: 0,
      [theme.breakpoints.down('xl')]: {
        width: theme.spacing(38),
      },
      [theme.breakpoints.down('lg')]: {
        alignItems: 'stretch',
        width: '100%',
        ...commonStyles.flexColumnGap(2),
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.flexColumnGap(1.5),
      },
    },
  };
};

