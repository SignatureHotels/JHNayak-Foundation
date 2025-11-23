import { useCommonStyles } from '../../../../assets/styles/commonStyles';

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

