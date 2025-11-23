import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  ChartConfig,
  ChartLabels,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useVolatilityChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap',
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendLine: {
      width: theme.spacing(2.5),
      height: '2px',
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    legendLine30Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
    },
    legendLine60Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
    legendLine90Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
    },
    legendLinePrice: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
    },
  };
};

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

