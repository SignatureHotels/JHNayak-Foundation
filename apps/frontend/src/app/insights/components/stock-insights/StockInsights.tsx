import { Box, useTheme } from '@mui/material';
import {
  COMPONENT_COLORS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import InsightsChart from '../insights-chart/InsightsChart';
import VolatilityOverviewChart from '../volatility-overview/VolatilityOverviewChart';
import CorrelationHeatmap from '../correlation-heatmap/CorrelationHeatmap';
import VolatilityBenchmark from '../volatility-benchmark/VolatilityBenchmark';
import StockInsightsHeaderCard from './StockInsightsHeaderCard';

const useStockInsightsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: '100%',
      minHeight: LayoutConfig.STOCK_INSIGHTS.MIN_HEIGHT,
      gap: LayoutConfig.STOCK_INSIGHTS.GAP,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.padding(3),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      boxSizing: 'border-box',
    },
    bottomChartsContainer: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
    },
  };
};

const StockInsights = () => {
  const styles = useStockInsightsStyles();

  return (
    <Box sx={styles.container}>
      <StockInsightsHeaderCard />

      <InsightsChart />

      <VolatilityOverviewChart />

      <Box sx={styles.bottomChartsContainer}>
        <CorrelationHeatmap />
        <VolatilityBenchmark />
      </Box>
    </Box>
  );
};

export default StockInsights;
