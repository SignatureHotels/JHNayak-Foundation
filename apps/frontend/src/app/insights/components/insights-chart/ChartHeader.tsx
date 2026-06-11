import React from 'react';
import { Box, Typography, Button, Select, MenuItem } from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useChartHeaderStyles } from './InsightsChart.styles';
import type { Timeframe } from '../../utils/historical-price-transform';

interface ChartHeaderProps {
  showForex: boolean;
  showHSI: boolean;
  showPeer: boolean;
  // showMarketIndex: boolean;
  onForexChange: (checked: boolean) => void;
  onHSIChange: (checked: boolean) => void;
  onPeerChange: (checked: boolean) => void;
  // onMarketIndexChange: (checked: boolean) => void;
  forexLabel?: string;
  benchmarkLabel?: string;
  peerLabel?: string;
  marketLabel?: string;
  timeframe: Timeframe;
  onTimeframeChange: (value: Timeframe) => void;
  rsiValue?: number;
  isTodayAvailable?: boolean;
}

const ChartHeader: React.FC<ChartHeaderProps> = ({
  showForex,
  showHSI,
  showPeer,
  // showMarketIndex,
  onForexChange,
  onHSIChange,
  onPeerChange,
  // onMarketIndexChange,
  forexLabel,
  benchmarkLabel,
  peerLabel,
  marketLabel,
  timeframe,
  onTimeframeChange,
  rsiValue,
  isTodayAvailable = true,
}) => {
  const styles = useChartHeaderStyles();

  const title =
    rsiValue !== undefined
      ? `${ChartLabels.RSI_TITLE}: ${rsiValue.toFixed(2)}`
      : ChartLabels.RSI_TITLE;

  return (
    <Box sx={styles.headerContainer}>
      <Box sx={styles.titleContainer}>
        <Typography variant="h6" sx={styles.titleText}>
          {title}
        </Typography>
      </Box>
      <Select
        size="small"
        value={timeframe}
        onChange={(e) => onTimeframeChange(e.target.value as Timeframe)}
        sx={styles.timeframeSelect}
      >
        <MenuItem value="today" disabled={!isTodayAvailable}>
          1 Day
        </MenuItem>
        <MenuItem value="1w">1 Week</MenuItem>
        <MenuItem value="1m">1 Month</MenuItem>
        <MenuItem value="2m">2 Months</MenuItem>
        <MenuItem value="6m">6 Months</MenuItem>
        <MenuItem value="1y">1 Year</MenuItem>
        <MenuItem value="5y">5 Years</MenuItem>
        <MenuItem value="10y">10 Years</MenuItem>
      </Select>
      <Box sx={styles.buttonsContainer}>
        <Button
          variant={showForex ? 'contained' : 'outlined'}
          onClick={() => {
            const checked = !showForex;
            onForexChange(checked);
            if (checked) {
              onHSIChange(false);
              onPeerChange(false);
              // onMarketIndexChange(false);
            }
          }}
          sx={styles.filterButton(showForex)}
        >
          {forexLabel || ChartLabels.FOREX}
        </Button>
        <Button
          variant={showHSI ? 'contained' : 'outlined'}
          onClick={() => {
            const checked = !showHSI;
            onHSIChange(checked);
            if (checked) {
              onForexChange(false);
              onPeerChange(false);
              // onMarketIndexChange(false);
            }
          }}
          sx={styles.filterButton(showHSI)}
        >
          {benchmarkLabel || ChartLabels.BENCHMARK}
        </Button>
        <Button
          variant={showPeer ? 'contained' : 'outlined'}
          onClick={() => {
            const checked = !showPeer;
            onPeerChange(checked);
            if (checked) {
              onForexChange(false);
              onHSIChange(false);
              // onMarketIndexChange(false);
            }
          }}
          sx={styles.filterButton(showPeer)}
        >
          {peerLabel || ChartLabels.PEER}
        </Button>
        {/* <Button
          variant={showMarketIndex ? 'contained' : 'outlined'}
          onClick={() => {
            const checked = !showMarketIndex;
            onMarketIndexChange(checked);
            if (checked) {
              onForexChange(false);
              onHSIChange(false);
              onPeerChange(false);
            }
          }}
          sx={styles.filterButton(showMarketIndex)}
        >
          {marketLabel || ChartLabels.MARKET_INDEX}
        </Button> */}
      </Box>
    </Box>
  );
};

export default ChartHeader;
