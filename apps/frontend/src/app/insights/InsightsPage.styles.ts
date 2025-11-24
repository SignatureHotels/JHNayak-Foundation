import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useInsightsPageStyles = () => {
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
      minWidth: '320px',
      maxWidth: '380px',
      flexShrink: 0,
    },
  };
};

