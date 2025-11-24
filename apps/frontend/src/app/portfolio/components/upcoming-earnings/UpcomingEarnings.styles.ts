import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useUpcomingEarningsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.white,
    earningsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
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
