import { Box } from '@mui/material';
import { InsightsChart } from '../insights-chart';
import { VolatilityOverviewChart } from '../volatility-overview';
import { CorrelationHeatmap } from '../correlation-heatmap';
import { VolatilityBenchmark } from '../volatility-benchmark';
import { StockInsightsHeaderCard } from './';
import { useStockInsightsStyles } from './StockInsights.styles';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';

interface StockInsightsProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | null;
}

const StockInsights = ({ stockId, ticker, stockData }: StockInsightsProps) => {
  const styles = useStockInsightsStyles();

  return (
    <Box sx={styles.container}>
      <StockInsightsHeaderCard stockId={stockId} ticker={ticker} stockData={stockData} />

      <InsightsChart stockId={stockId} ticker={ticker} />

      <VolatilityOverviewChart stockId={stockId} ticker={ticker} />

      <Box sx={styles.bottomChartsContainer}>
        <CorrelationHeatmap stockId={stockId} />
        <VolatilityBenchmark stockId={stockId} ticker={ticker} />
      </Box>
    </Box>
  );
};

export default StockInsights;
