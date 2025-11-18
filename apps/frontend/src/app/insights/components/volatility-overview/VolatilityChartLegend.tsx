import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  ComponentColors,
  ChartConfig,
  ChartLabels,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useVolatilityChartLegendStyles = () => {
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
      width: '20px',
      height: '2px',
    },
    legendLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
    },
    legendLine30Days: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
    },
    legendLine60Days: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
    legendLine90Days: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
    },
    legendLinePrice: {
      width: '20px',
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
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_30_DAYS}
          </Typography>
        </Box>
      )}
      {show60Days && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine60Days} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_60_DAYS}
          </Typography>
        </Box>
      )}
      {show90Days && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine90Days} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.VOLATILITY_90_DAYS}
          </Typography>
        </Box>
      )}
      {showPrice && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLinePrice} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.PRICE}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default VolatilityChartLegend;

