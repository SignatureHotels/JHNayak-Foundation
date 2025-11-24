import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioValueStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.mb(2),
    },
  };
};

export const usePortfolioValueChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    buttonGroupContainer: {
      ...commonStyles.mt(3),
    },
    chartHeight: 430,
    portfolioStrokeColor: themeColors.green,
    portfolioMarkerFill: themeColors.green,
    eventFill: themeColors.warning,
    backgroundColor: themeColors.black,
  };
};
