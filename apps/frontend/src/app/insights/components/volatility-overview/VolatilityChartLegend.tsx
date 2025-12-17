import React from 'react';
import { Box, Typography } from '@mui/material';
import { ChartLabels, ChartConfig } from '../../utils/constants';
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

  // Determine active color for legend
  let activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR; // Default
  if (show60Days) {
    activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR;
  } else if (show90Days) {
    activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR;
  }

  return (
    <Box sx={styles.legendContainer}>
      {(show30Days || show60Days || show90Days) && (
        <Box sx={styles.legendItem}>
          <Box
            sx={{
              ...styles.legendLineVolatility,
              backgroundColor: activeColor,
            }}
          />
          <Typography variant="body2" sx={styles.legendLabel}>
            Volatility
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
