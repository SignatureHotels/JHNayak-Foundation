import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useFundamentalsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      display: 'flex',
      flexDirection: 'column',
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingTop(1),
      ...commonStyles.paddingBottom(1),
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      flex: 1,
      minHeight: 0,
      gap: 0,
    },
    pageContentWrapper: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      gap: theme.spacing(0),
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
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    earningsOutlookWrapper: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
    },
    rightSection: {
      flex: 1,
      minWidth: 0,
    },
    analysisSection: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    analysisLeft: {
      flex: 1,
      minWidth: 0,
    },
    analysisRight: {
      flex: 1,
      minWidth: 0,
    },
  };
};

