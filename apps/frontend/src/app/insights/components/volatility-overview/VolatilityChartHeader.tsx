import React from 'react';
import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { ChartLabels, VOLATILITY_RSI_TITLE } from '../../utils/constants';
import { useVolatilityChartHeaderStyles } from './VolatilityOverviewChart.styles';

interface VolatilityChartHeaderProps {
  show30Days: boolean;
  show60Days: boolean;
  show90Days: boolean;
  on30DaysChange: (checked: boolean) => void;
  on60DaysChange: (checked: boolean) => void;
  on90DaysChange: (checked: boolean) => void;
}

const VolatilityChartHeader: React.FC<VolatilityChartHeaderProps> = ({
  show30Days,
  show60Days,
  show90Days,
  on30DaysChange,
  on60DaysChange,
  on90DaysChange,
}) => {
  const styles = useVolatilityChartHeaderStyles();

  const rsiTitle = `${ChartLabels.RSI_TITLE} ${VOLATILITY_RSI_TITLE.PERIOD}:${VOLATILITY_RSI_TITLE.FOREX}:${VOLATILITY_RSI_TITLE.HSI}`;

  return (
    <Box sx={styles.chartHeader}>
      <Box sx={styles.checkboxesContainer}>
        <Typography variant="body2" sx={styles.rsiTitle}>
          {rsiTitle}
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={show30Days}
              onChange={(e) => on30DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_30_DAYS}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={show60Days}
              onChange={(e) => on60DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_60_DAYS}
          sx={styles.checkboxLabel}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={show90Days}
              onChange={(e) => on90DaysChange(e.target.checked)}
              sx={styles.checkbox}
            />
          }
          label={ChartLabels.VOLATILITY_90_DAYS}
          sx={styles.checkboxLabel}
        />
      </Box>
    </Box>
  );
};

export default VolatilityChartHeader;
