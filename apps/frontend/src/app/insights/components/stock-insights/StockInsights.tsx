import { Box, useTheme } from '@mui/material';
import {
  ComponentColors,
  LayoutConfig,
} from '../../utils/constants';
import InsightsChart from '../insights-chart/InsightsChart';
import VolatilityOverviewChart from '../volatility-overview/VolatilityOverviewChart';
import CorrelationHeatmap from '../correlation-heatmap/CorrelationHeatmap';
import VolatilityBenchmark from '../volatility-benchmark/VolatilityBenchmark';
import StockInsightsHeaderCard from './StockInsightsHeaderCard';

const useStockInsightsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      maxWidth: LayoutConfig.STOCK_INSIGHTS.MAX_WIDTH,
      minHeight: LayoutConfig.STOCK_INSIGHTS.MIN_HEIGHT,
      gap: LayoutConfig.STOCK_INSIGHTS.GAP,
      backgroundColor: ComponentColors.BG_GREY1,
      borderRadius: theme.spacing(1.5),
      padding: theme.spacing(3),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      boxSizing: 'border-box',
    },
    bottomChartsContainer: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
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
