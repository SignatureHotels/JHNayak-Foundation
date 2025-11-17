import { Box, Typography } from '@mui/material';
import { useStockInsightsStyles } from './StockInsights.styles';
import { ComponentLabels } from '../../utils/constants';
import InsightsChart from '../insights-chart/InsightsChart';
import VolatilityOverviewChart from '../volatility-overview/VolatilityOverviewChart';
import CorrelationHeatmap from '../correlation-heatmap/CorrelationHeatmap';
import VolatilityBenchmark from '../volatility-benchmark/VolatilityBenchmark';

const StockInsights = () => {
  const styles = useStockInsightsStyles();

  return (
    <Box sx={styles.container}>
      {/* Header Card - Divided into Left and Right */}
      <Box sx={styles.headerCard}>
        {/* Left Card - Larger container */}
        <Box sx={styles.leftCard}>
          {/* Company name and overlay label */}
          <Box sx={styles.headerLeft}>
            <Typography sx={styles.companyName}>
              Microport Scientific Corporation
            </Typography>
            <Typography sx={styles.overlayLabel}>
              {ComponentLabels.PRICE_VOLATILITY_OVERLAY}
            </Typography>
          </Box>

          {/* Main Price Section */}
          <Box sx={styles.priceSection}>
            <Typography sx={styles.mainPrice}>HKD 160</Typography>
            <Box sx={styles.priceChanges}>
              <Typography sx={styles.priceChange}>+2.24</Typography>
              <Typography sx={styles.priceChange}>+0.26%</Typography>
            </Box>
          </Box>

          {/* Alert Section */}
          <Box sx={styles.alertSection}>
            <Typography sx={styles.alertText}>
              {ComponentLabels.ALERT}
            </Typography>
            <Typography sx={styles.alertHighlight}>
              {ComponentLabels.VOLATILITY_SPIKE}
            </Typography>
            <Typography sx={styles.alertText}>| 19:59 04/26 EDT</Typography>
          </Box>
        </Box>

        {/* Right Card - Smaller container */}
        <Box sx={styles.rightCard}>
          {/* Currency Section */}
          <Box sx={styles.currencySection}>
            <Box sx={styles.currencyRow}>
              <Typography sx={styles.currencyLabel}>
                {ComponentLabels.CURRENCY_HKD}
              </Typography>
              <Typography sx={styles.currencyValueRed}>$129</Typography>
            </Box>
            <Box sx={styles.currencyRow}>
              <Typography sx={styles.currencyLabel}>
                {ComponentLabels.CURRENCY_USD}
              </Typography>
              <Typography sx={styles.currencyValue}>$160</Typography>
            </Box>
            <Box sx={styles.currencyRow}>
              <Typography sx={styles.currencyLabel}>
                {ComponentLabels.CURRENCY_USD}
              </Typography>
              <Typography sx={styles.currencyValue}>$109</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* RSI Chart Container */}
      <InsightsChart />

      {/* Volatility Overview Chart Container */}
      <VolatilityOverviewChart />

      {/* Correlation Heatmap and Volatility Benchmark - Side by Side */}
      <Box sx={styles.bottomChartsContainer}>
        <CorrelationHeatmap />
        <VolatilityBenchmark />
      </Box>
    </Box>
  );
};

export default StockInsights;
