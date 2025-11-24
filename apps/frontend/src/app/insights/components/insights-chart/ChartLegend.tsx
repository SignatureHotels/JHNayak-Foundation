import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  ChartLabels,
} from '../../utils/constants';
import { useChartLegendStyles } from './InsightsChart.styles';

interface ChartLegendProps {
  showForex: boolean;
  showHSI: boolean;
  showPeer: boolean;
  showMarketIndex: boolean;
}

const ChartLegend: React.FC<ChartLegendProps> = ({
  showForex,
  showHSI,
  showPeer,
  showMarketIndex,
}) => {
  const styles = useChartLegendStyles();

  return (
    <Box sx={styles.legendContainer}>
      {showForex && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineForex} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.FOREX}
          </Typography>
        </Box>
      )}
      {showHSI && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineHSI} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.HSI}
          </Typography>
        </Box>
      )}
      {showPeer && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLinePeer} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.PEER}
          </Typography>
        </Box>
      )}
      {showMarketIndex && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineMarketIndex} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {ChartLabels.MARKET_INDEX}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ChartLegend;
