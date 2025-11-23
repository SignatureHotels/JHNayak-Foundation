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

const VolatilityBenchmark = () => {
  const styles = useVolatilityBenchmarkStyles();

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <SectionHeader title={ChartLabels.VOLATILITY_VS_BENCHMARK} innerHeader />
      <Typography variant="body2" sx={styles.description}>
        {VOLATILITY_BENCHMARK_DESCRIPTION}
      </Typography>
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
