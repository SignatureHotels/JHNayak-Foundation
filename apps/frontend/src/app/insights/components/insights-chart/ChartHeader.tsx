import React from 'react';
import {
  Box,
  Typography,
  Checkbox,
  FormControlLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useChartHeaderStyles } from './InsightsChart.styles';

interface ChartHeaderProps {
  showForex: boolean;
  showHSI: boolean;
  showPeer: boolean;
  showMarketIndex: boolean;
  onForexChange: (checked: boolean) => void;
  onHSIChange: (checked: boolean) => void;
  onPeerChange: (checked: boolean) => void;
  onMarketIndexChange: (checked: boolean) => void;
  forexLabel?: string;
  benchmarkLabel?: string;
  peerLabel?: string;
  marketLabel?: string;
  timeframe: 'today' | '6m' | '1y' | '5y' | '10y';
  onTimeframeChange: (value: 'today' | '6m' | '1y' | '5y' | '10y') => void;
}

const ChartHeader: React.FC<ChartHeaderProps> = ({
  showForex,
  showHSI,
  showPeer,
  showMarketIndex,
  onForexChange,
  onHSIChange,
  onPeerChange,
  onMarketIndexChange,
  forexLabel,
  benchmarkLabel,
  peerLabel,
  marketLabel,
  timeframe,
  onTimeframeChange,
}) => {
  const styles = useChartHeaderStyles();

  const title = `${ChartLabels.RSI_TITLE} 14:62:56`;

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
        onChange={(e) =>
          onTimeframeChange(
            e.target.value as 'today' | '6m' | '1y' | '5y' | '10y'
          )
        }
        sx={styles.timeframeSelect}
      >
        <MenuItem value="today">Today</MenuItem>
        <MenuItem value="6m">6 Months</MenuItem>
        <MenuItem value="1y">1 Year</MenuItem>
        <MenuItem value="5y">5 Years</MenuItem>
        <MenuItem value="10y">10 Years</MenuItem>
      </Select>
      <Box sx={styles.checkboxesContainer}>
        <FormControlLabel
          control={
            <Checkbox
              checked={showForex}
              onChange={(e) => {
                const checked = e.target.checked;
                onForexChange(checked);
                if (checked) {
                  onHSIChange(false);
                  onPeerChange(false);
                  onMarketIndexChange(false);
                }
              }}
              sx={styles.checkbox}
            />
          }
          label={forexLabel || ChartLabels.FOREX}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showHSI}
              onChange={(e) => {
                const checked = e.target.checked;
                onHSIChange(checked);
                if (checked) {
                  onForexChange(false);
                  onPeerChange(false);
                  onMarketIndexChange(false);
                }
              }}
              sx={styles.checkbox}
            />
          }
          label={benchmarkLabel || ChartLabels.BENCHMARK}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showPeer}
              onChange={(e) => {
                const checked = e.target.checked;
                onPeerChange(checked);
                if (checked) {
                  onForexChange(false);
                  onHSIChange(false);
                  onMarketIndexChange(false);
                }
              }}
              sx={styles.checkbox}
            />
          }
          label={peerLabel || ChartLabels.PEER}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showMarketIndex}
              onChange={(e) => {
                const checked = e.target.checked;
                onMarketIndexChange(checked);
                if (checked) {
                  onForexChange(false);
                  onHSIChange(false);
                  onPeerChange(false);
                }
              }}
              sx={styles.checkbox}
            />
          }
          label={marketLabel || ChartLabels.MARKET_INDEX}
          sx={styles.checkboxLabel}
        />
      </Box>
    </Box>
  );
};

export default ChartHeader;
