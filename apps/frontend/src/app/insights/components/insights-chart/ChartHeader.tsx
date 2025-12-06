import React from 'react';
import { Box, Typography, Checkbox, FormControlLabel } from '@mui/material';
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
}) => {
  const styles = useChartHeaderStyles();

  const title = `${ChartLabels.RSI_TITLE} 14:62:56`;

  return (
    <Box sx={styles.headerContainer}>
      <Box sx={styles.titleContainer}>
        <Typography variant="h6" sx={styles.titleText}>{title}</Typography>
      </Box>
      <Box sx={styles.checkboxesContainer}>
        <FormControlLabel
          control={
            <Checkbox
              checked={showForex}
              onChange={(e) => onForexChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.FOREX}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showHSI}
              onChange={(e) => onHSIChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.HSI}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showPeer}
              onChange={(e) => onPeerChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.PEER}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={showMarketIndex}
              onChange={(e) => onMarketIndexChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.MARKET_INDEX}
          sx={styles.checkboxLabel}
        />
      </Box>
    </Box>
  );
};

export default ChartHeader;
