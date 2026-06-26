import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from './utils/colorMode';

export const useTechnicalIndicatorPageStyles = (
  colorMode: TechnicalIndicatorColorMode
) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(colors.page),
      minHeight: '100vh',
      paddingTop: theme.spacing(1),
      paddingBottom: theme.spacing(1),
      paddingLeft: theme.spacing(0.5),
      paddingRight: theme.spacing(0.5),
      overflowX: 'hidden' as const,
      transition: 'background-color 180ms ease',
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
      position: 'relative' as const,
      zIndex: 100,
    },
    stockValuesWrapper: {
      width: '100%',
      display: 'flex',
      justifyContent: 'flex-end',
      marginTop: theme.spacing(0.75),
      position: 'relative' as const,
      zIndex: 1,
    },
    indicatorCardsWrapper: {
      width: '100%',
      marginTop: theme.spacing(2),
    },
    chartOutlookWrapper: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: theme.spacing(2),
      width: '100%',
      marginTop: theme.spacing(2),
      alignItems: 'stretch',
      [theme.breakpoints.up('lg')]: {
        gridTemplateColumns: 'minmax(0, 1fr) minmax(260px, 0.32fr)',
      },
    },
    outlookWrapper: {
      height: 0,
      minHeight: '100%',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    evidenceWrapper: {
      width: '100%',
      marginTop: theme.spacing(2),
    },
    compositeSignalWrapper: {
      width: '100%',
      marginTop: theme.spacing(2.5),
    },
    analysisBreakdownWrapper: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: theme.spacing(2),
      width: '100%',
      marginTop: theme.spacing(2.5),
      alignItems: 'stretch',
      [theme.breakpoints.up('lg')]: {
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
      },
    },
    chatbotWrapper: {
      width: '100%',
      marginTop: theme.spacing(2.5),
    },
  };
};
