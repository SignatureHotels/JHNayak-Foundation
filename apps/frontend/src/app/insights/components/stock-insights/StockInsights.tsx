import { Box } from '@mui/material';
import { InsightsChart } from '../insights-chart';
import { VolatilityOverviewChart } from '../volatility-overview';
import { CorrelationHeatmap } from '../correlation-heatmap';
import { VolatilityBenchmark } from '../volatility-benchmark';
import { StockInsightsHeaderCard } from './';
import { useStockInsightsStyles } from './StockInsights.styles';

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
