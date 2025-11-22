import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useInsightsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1),
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    rightSidebar: {
      ...commonStyles.flexColumnGap(0.5),
      width: '320px',
      flexShrink: 0,
    },
  };
};

