import React from 'react';
import { Box, Typography } from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useVolatilityChartLegendStyles } from './VolatilityOverviewChart.styles';

interface VolatilityChartLegendProps {
  show30Days: boolean;
  show60Days: boolean;
  show90Days: boolean;
  showPrice?: boolean;
}

const VolatilityChartLegend: React.FC<VolatilityChartLegendProps> = ({
  show30Days,
  show60Days,
  show90Days,
  showPrice = false,
}) => {
  const styles = useVolatilityChartLegendStyles();

  return (
    <Box sx={styles.legendContainer}>
      {show30Days && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine30Days} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_30_DAYS}
          </Typography>
        </Box>
      )}
      {show60Days && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine60Days} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_60_DAYS}
          </Typography>
        </Box>
      )}
      {show90Days && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine90Days} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_90_DAYS}
          </Typography>
        </Box>
      )}
      {showPrice && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLinePrice} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.PRICE}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default VolatilityChartLegend;

