import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  ChartConfig,
  ChartLabels,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useChartLegendStyles = () => {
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
    legendLineForex: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.FOREX_COLOR,
    },
    legendLineHSI: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.HSI_COLOR,
    },
    legendLinePeer: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.PEER_COLOR,
    },
    legendLineMarketIndex: {
      width: theme.spacing(2.5),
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
