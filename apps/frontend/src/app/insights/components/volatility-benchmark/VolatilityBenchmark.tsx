import { Box, Typography } from '@mui/material';
import { useMemo } from 'react';
import { ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { BenchmarkBar, UpdateFooter } from './';
import { useVolatilityBenchmarkStyles } from './VolatilityBenchmark.styles';
import { useStockVsBenchmarkVolatility } from '../../../../api-hooks/insights/useStockVsBenchmarkVolatility';
import { transformVolatilityData } from '../../utils/volatilityTransform';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';

interface VolatilityBenchmarkProps {
  stockId: number;
  ticker?: string;
}

const VolatilityBenchmark = ({ stockId, ticker }: VolatilityBenchmarkProps) => {
  const styles = useVolatilityBenchmarkStyles();
  const escapeRegExp = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // API call to fetch volatility data
  const {
    data: apiData = [],
    isLoading,
    error,
    isError,
  } = useStockVsBenchmarkVolatility(stockId);

  // Fetch stock details for the name
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);
  const stockName = stocksDetails?.company_name || ticker || 'Stock';

  // Transform API data to component format
  const apiStockSymbol = apiData?.[0]?.stock_symbol;
  const chartTicker = apiStockSymbol || ticker || 'Stock';
  const transformedData = useMemo(() => {
    if (!apiData || apiData.length === 0) {
      return null;
    }
    // Use API stock symbol for bar labels so ticker matches backend view rows.
    const result = transformVolatilityData(apiData, '30D', chartTicker);

    if (result && stockName) {
      // Re-generate description with full stockName for better readability
      return {
        ...result,
        description: result.description.replace(
          new RegExp(escapeRegExp(chartTicker), 'g'),
          stockName
        ),
      };
    }

    return result;
  }, [apiData, chartTicker, stockName]);

  // Loading state
  if (isLoading) {
    return (
      <CardLayout variant="black" sx={styles.cardContainer}>
        <SectionHeader
          title={ChartLabels.VOLATILITY_VS_BENCHMARK}
          innerHeader
        />
        <Box sx={{ padding: 2, textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Loading volatility data...
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  // Error state
  if (isError || error) {
    return (
      <CardLayout variant="black" sx={styles.cardContainer}>
        <SectionHeader
          title={ChartLabels.VOLATILITY_VS_BENCHMARK}
          innerHeader
        />
        <Box sx={{ padding: 2, textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Error loading volatility data. Please try again later.
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  // No data state
  if (!transformedData || transformedData.data.length === 0) {
    return (
      <CardLayout variant="black" sx={styles.cardContainer}>
        <SectionHeader
          title={ChartLabels.VOLATILITY_VS_BENCHMARK}
          innerHeader
        />
        <Box sx={{ padding: 2, textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            No volatility data available for this stock.
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <SectionHeader title={ChartLabels.VOLATILITY_VS_BENCHMARK} innerHeader />
      <Typography variant="body2" sx={styles.description}>
        {transformedData.description}
      </Typography>
      <Box sx={styles.barsContainer}>
        {transformedData.data.map((item) => (
          <BenchmarkBar key={item.name} item={item} />
        ))}
      </Box>
      {/* <UpdateFooter lastUpdated={transformedData.lastUpdated} /> */}
    </CardLayout>
  );
};

export default VolatilityBenchmark;
