import { Box, Typography } from '@mui/material';
import {
  volatilityBenchmarkData,
  VOLATILITY_BENCHMARK_DESCRIPTION,
  LAST_UPDATED,
} from '../../mock-data/volatility-benchmark';
import { ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { BenchmarkBar, UpdateFooter } from './';
import { useVolatilityBenchmarkStyles } from './VolatilityBenchmark.styles';
// TODO: Uncomment when ready to use real API data
// import { useStockVsBenchmarkVolatility } from '../../../../api-hooks/insights/useStockVsBenchmarkVolatility';
// import { transformVolatilityData } from '../../utils/volatilityTransform';

interface VolatilityBenchmarkProps {
  stockId: number;
}

const VolatilityBenchmark = ({ stockId }: VolatilityBenchmarkProps) => {
  const styles = useVolatilityBenchmarkStyles();

  // TODO: Uncomment when ready to use real API data
  // API call to fetch volatility data
  // const {
  //   data: apiData = [],
  //   isLoading,
  //   error,
  //   isError,
  // } = useStockVsBenchmarkVolatility(stockId);

  // Transform API data to component format
  // const transformedData = useMemo(() => {
  //   if (!apiData || apiData.length === 0) {
  //     return null;
  //   }

  //   // Debug: Log available periods
  //   const availablePeriods = [...new Set(apiData.map((d) => d.period))];
  //   if (availablePeriods.length > 0) {
  //     console.log('[VolatilityBenchmark] Available periods:', availablePeriods);
  //   }

  //   return transformVolatilityData(apiData, '30D');
  // }, [apiData]);

  // Loading state
  // if (isLoading) {
  //   return (
  //     <CardLayout variant="black" sx={styles.cardContainer}>
  //       <SectionHeader
  //         title={ChartLabels.VOLATILITY_VS_BENCHMARK}
  //         innerHeader
  //       />
  //       <Box sx={{ padding: 2, textAlign: 'center' }}>
  //         <Typography
  //           variant="body2"
  //           sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
  //         >
  //           Loading volatility data...
  //         </Typography>
  //       </Box>
  //     </CardLayout>
  //   );
  // }

  // Error state
  // if (isError || error) {
  //   return (
  //     <CardLayout variant="black" sx={styles.cardContainer}>
  //       <SectionHeader
  //         title={ChartLabels.VOLATILITY_VS_BENCHMARK}
  //         innerHeader
  //       />
  //       <Box sx={{ padding: 2, textAlign: 'center' }}>
  //         <Typography
  //           variant="body2"
  //           sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
  //         >
  //           Error loading volatility data. Please try again later.
  //         </Typography>
  //       </Box>
  //     </CardLayout>
  //   );
  // }

  // No data state - check if API returned empty or transformation failed
  // if (!isLoading && (!apiData || apiData.length === 0)) {
  //   return (
  //     <CardLayout variant="black" sx={styles.cardContainer}>
  //       <SectionHeader
  //         title={ChartLabels.VOLATILITY_VS_BENCHMARK}
  //         innerHeader
  //       />
  //       <Box sx={{ padding: 2, textAlign: 'center' }}>
  //         <Typography
  //           variant="body2"
  //           sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
  //         >
  //           No volatility data available for this stock.
  //         </Typography>
  //       </Box>
  //     </CardLayout>
  //   );
  // }

  // Transformation failed or no valid data
  // if (!transformedData || transformedData.data.length === 0) {
  //   return (
  //     <CardLayout variant="black" sx={styles.cardContainer}>
  //       <SectionHeader
  //         title={ChartLabels.VOLATILITY_VS_BENCHMARK}
  //         innerHeader
  //       />
  //       <Box sx={{ padding: 2, textAlign: 'center' }}>
  //         <Typography
  //           variant="body2"
  //           sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
  //         >
  //           Unable to process volatility data. Data may be incomplete or
  //           invalid.
  //         </Typography>
  //       </Box>
  //     </CardLayout>
  //   );
  // }

  // Using mock data for now - TODO: Replace with real API data
  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <SectionHeader title={ChartLabels.VOLATILITY_VS_BENCHMARK} innerHeader />
      {/* <Typography variant="body2" sx={styles.description}>
        {VOLATILITY_BENCHMARK_DESCRIPTION}
      </Typography> */}
      <Box sx={styles.barsContainer}>
        {volatilityBenchmarkData.map((item) => (
          <BenchmarkBar key={item.name} item={item} />
        ))}
      </Box>
      <UpdateFooter lastUpdated={LAST_UPDATED} />
    </CardLayout>
  );
};

export default VolatilityBenchmark;
