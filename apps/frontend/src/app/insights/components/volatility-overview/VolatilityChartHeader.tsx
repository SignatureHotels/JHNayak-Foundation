import React from 'react';
import { Box, Typography } from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useVolatilityChartHeaderStyles } from './VolatilityOverviewChart.styles';

interface VolatilityChartHeaderProps {
  rsiValue?: number;
}

const VolatilityChartHeader: React.FC<VolatilityChartHeaderProps> = ({
  rsiValue,
}) => {
  const styles = useVolatilityChartHeaderStyles();

  const rsiTitle = rsiValue !== undefined ? `${ChartLabels.RSI_TITLE}: ${rsiValue.toFixed(2)}` : ChartLabels.RSI_TITLE;

  return (
    <Box sx={styles.chartHeader}>
      <Typography variant="body2" sx={styles.rsiTitle}>
        {rsiTitle}
      </Typography>
    </Box>
  );
};

export default VolatilityChartHeader;
