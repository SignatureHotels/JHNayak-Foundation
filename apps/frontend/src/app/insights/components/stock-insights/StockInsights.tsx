import { Box } from '@mui/material';
import { InsightsChart } from '../insights-chart';
import { VolatilityOverviewChart } from '../volatility-overview';
import { CorrelationHeatmap } from '../correlation-heatmap';
import { VolatilityBenchmark } from '../volatility-benchmark';
import { StockInsightsHeaderCard } from './';
import { useStockInsightsStyles } from './StockInsights.styles';
import { PortfolioStocksDetails, StocksDetails } from '@ef-workspace/shared-utility';
import { Timeframe } from '../../utils/historical-price-transform';

interface StockInsightsProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
  globalTimeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

const StockInsights = ({
  stockId,
  ticker,
  stockData,
  globalTimeframe,
  onTimeframeChange,
}: StockInsightsProps) => {
  const styles = useStockInsightsStyles();

  return (
    <Box sx={styles.container}>
      <StockInsightsHeaderCard stockId={stockId} ticker={ticker} stockData={stockData} />

      <InsightsChart
        stockId={stockId}
        ticker={ticker}
        timeframe={globalTimeframe}
        onTimeframeChange={onTimeframeChange}
      />

      <VolatilityOverviewChart
        stockId={stockId}
        ticker={ticker}
        globalTimeframe={globalTimeframe}
      />

      <Box sx={styles.bottomChartsContainer}>
        <CorrelationHeatmap stockId={stockId} />
        <VolatilityBenchmark stockId={stockId} ticker={ticker} />
      </Box>
    </Box>
  );
};

export default StockInsights;
