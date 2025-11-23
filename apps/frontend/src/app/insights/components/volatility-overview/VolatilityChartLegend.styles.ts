import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ChartConfig } from '../../utils/constants';

export const useVolatilityChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap',
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendLine: {
      width: theme.spacing(2.5),
      height: '2px',
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    legendLine30Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
    },
    legendLine60Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
    legendLine90Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
    },
    legendLinePrice: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
    },
  };
};

