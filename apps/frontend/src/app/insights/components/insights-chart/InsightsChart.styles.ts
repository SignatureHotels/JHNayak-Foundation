import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useInsightsChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      height: `${ChartConfig.RSI_CHART.HEIGHT}px`,
      ...commonStyles.flexColumnGap(0),
      width: '100%',
    },
    headerContainer: {
      width: '100%',
      flexShrink: 0,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

