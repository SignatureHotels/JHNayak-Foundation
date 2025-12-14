import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useUpcomingEarningsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      ...commonStyles.paddingBottom(2),
    },
    iconColor: themeColors.white,
    earningsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
      minHeight: 0, // Important for flex children to allow scrolling
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      msOverflowStyle: 'none',
      scrollbarWidth: 'none',
    },
    errorContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      ...commonStyles.padding(2),
    },
    emptyContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      ...commonStyles.padding(2),
    },
  };
};

export const useUpcomingEarningCardStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'flex',
      flexDirection: 'row',
      ...commonStyles.flexAlignCenter,
    },
    companyContainer: {
      width: '50%',
    },
    infoContainer: {
      width: '50%',
      ...commonStyles.flexColumnGap(1),
      ...commonStyles.flexAlignEnd,
    },
    companyTitle: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    estimatedEarnings: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
  };
};
