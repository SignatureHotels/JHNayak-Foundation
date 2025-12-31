import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useVolatilityChartHeaderStyles } from './VolatilityOverviewChart.styles';

interface VolatilityChartHeaderProps {
  show30Days: boolean;
  show60Days: boolean;
  show90Days: boolean;
  on30DaysChange: (checked: boolean) => void;
  on60DaysChange: (checked: boolean) => void;
  on90DaysChange: (checked: boolean) => void;
  rsiValue?: number;
}

const VolatilityChartHeader: React.FC<VolatilityChartHeaderProps> = ({
  show30Days,
  show60Days,
  show90Days,
  on30DaysChange,
  on60DaysChange,
  on90DaysChange,
  rsiValue,
}) => {
  const styles = useVolatilityChartHeaderStyles();

  const rsiTitle = rsiValue !== undefined ? `${ChartLabels.RSI_TITLE}: ${rsiValue.toFixed(2)}` : ChartLabels.RSI_TITLE;

  return (
    <Box sx={styles.chartHeader}>
      <Typography variant="body2" sx={styles.rsiTitle}>
        {rsiTitle}
      </Typography>
      <Box sx={styles.buttonGroup}>
        <Button
          sx={show30Days ? styles.buttonActive : styles.button}
          onClick={() => on30DaysChange(!show30Days)}
          variant="contained"
          size="small"
          disableElevation
        >
          30 Days
        </Button>
        <Button
          sx={show60Days ? styles.buttonActive : styles.button}
          onClick={() => on60DaysChange(!show60Days)}
          variant="contained"
          size="small"
          disableElevation
        >
          60 Days
        </Button>
        <Button
          sx={show90Days ? styles.buttonActive : styles.button}
          onClick={() => on90DaysChange(!show90Days)}
          variant="contained"
          size="small"
          disableElevation
        >
          90 Days
        </Button>
      </Box>
    </Box>
  );
};

export default VolatilityChartHeader;
