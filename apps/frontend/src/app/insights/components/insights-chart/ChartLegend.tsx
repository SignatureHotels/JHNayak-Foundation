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

const useChartLegendStyles = () => {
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
    legendLineForex: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.FOREX_COLOR,
    },
    legendLineHSI: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.HSI_COLOR,
    },
    legendLinePeer: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.PEER_COLOR,
    },
    legendLineMarketIndex: {
      width: '20px',
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    },
  };
};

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
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.FOREX}
          </Typography>
        </Box>
      )}
      {showHSI && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineHSI} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.HSI}
          </Typography>
        </Box>
      )}
      {showPeer && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLinePeer} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.PEER}
          </Typography>
        </Box>
      )}
      {showMarketIndex && (
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLineMarketIndex} />
          <Typography variant="body2" color="whiteText" sx={styles.legendLabel}>
            {ChartLabels.MARKET_INDEX}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ChartLegend;
