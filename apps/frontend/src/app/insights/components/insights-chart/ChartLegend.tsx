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
  showMarketIndex?: boolean;
  priceLabel?: string;
  forexLabel?: string;
  benchmarkLabel?: string;
  peerLabel?: string;
  marketLabel?: string;
}

const ChartLegend: React.FC<ChartLegendProps> = ({
  showForex,
  showHSI,
  showPeer,
  // showMarketIndex,
  priceLabel,
  forexLabel,
  benchmarkLabel,
  peerLabel,
  // marketLabel,
}) => {
  const styles = useChartLegendStyles();

  return (
    <Box sx={styles.legendContainer}>
      <Box sx={styles.legendItem}>
        <Box sx={styles.legendLinePrice} />
        <Typography variant="body2" sx={styles.legendLabel}>
          {priceLabel || ChartLabels.PRICE}
        </Typography>
      </Box>
      {showForex && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineForex} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {forexLabel || ChartLabels.FOREX}
          </Typography>
        </Box>
      )}
      {showHSI && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineHSI} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {benchmarkLabel || ChartLabels.BENCHMARK}
          </Typography>
        </Box>
      )}
      {showPeer && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLinePeer} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {peerLabel || ChartLabels.PEER}
          </Typography>
        </Box>
      )}
      {/* {showMarketIndex && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineMarketIndex} />
          <Typography variant="body2" sx={styles.legendLabel}>
            {marketLabel || ChartLabels.MARKET_INDEX}
          </Typography>
        </Box>
      )} */}
    </Box>
  );
};

export default ChartLegend;
