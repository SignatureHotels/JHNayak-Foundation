import { useTheme } from '@mui/material';
import {
  ChartConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap' as const,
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
    legendLineForex: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.FOREX_COLOR,
    },
    legendLineHSI: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.HSI_COLOR,
    },
    legendLinePeer: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.PEER_COLOR,
    },
    legendLineMarketIndex: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    },
  };
};

