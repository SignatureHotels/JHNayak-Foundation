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
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.paddingTop(2),
    },
    mainContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
      ...commonStyles.paddingTop(2),
    },
    stockInsightsWrapper: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
    rightSidebar: {
      ...commonStyles.flexColumnGap(0.5),
      width: '100%',
      minWidth: theme.spacing(40),
      maxWidth: theme.spacing(47.5),
      flexShrink: 0,
    },
  };
};

