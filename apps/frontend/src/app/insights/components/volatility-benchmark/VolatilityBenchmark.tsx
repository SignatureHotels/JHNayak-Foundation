import { Box, Typography, useTheme } from '@mui/material';
import {
  volatilityBenchmarkData,
  VOLATILITY_BENCHMARK_DESCRIPTION,
  LAST_UPDATED,
} from '../../mock-data/volatility-benchmark';
import {
  ComponentColors,
  ChartLabels,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import BenchmarkBar from './BenchmarkBar';
import UpdateFooter from './UpdateFooter';

const useVolatilityBenchmarkStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    description: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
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
      <Typography variant="body2" color="whiteText" sx={styles.description}>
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
