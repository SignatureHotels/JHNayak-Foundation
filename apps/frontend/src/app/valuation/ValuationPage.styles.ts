import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useValuationPageStyles = () => {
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
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    valuationContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0),
    },
    contentRow: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      width: '100%',
    },
    leftColumn: {
      flex: 1,
      minWidth: 0,
    },
    rightColumn: {
      flex: 1,
      minWidth: 0,
    },
  };
};

