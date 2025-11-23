import { Box, Typography, useTheme, alpha } from '@mui/material';
import {
  volatilityBenchmarkData,
  VOLATILITY_BENCHMARK_DESCRIPTION,
  LAST_UPDATED,
} from '../../mock-data/volatility-benchmark';
import {
  COMPONENT_COLORS,
  ChartLabels,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import BenchmarkBar from './BenchmarkBar';
import UpdateFooter from './UpdateFooter';

const useVolatilityBenchmarkStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      ...commonStyles.mb(2),
      ...commonStyles.mt(2),
      lineHeight: 1.5,
    },
    barsContainer: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(2),
      ...commonStyles.mt(3),
    },
  };
};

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
