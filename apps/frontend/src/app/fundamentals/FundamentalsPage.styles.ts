import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useFundamentalsPageStyles = () => {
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
      ...commonStyles.mt(2),
    },
    earningsOutlookWrapper: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(2),
    },
    rightSection: {
      flex: 1,
      minWidth: 0,
    },
    analysisSection: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(2),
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

