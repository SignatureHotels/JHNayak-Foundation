import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { ChartLabels } from '../../utils/constants';
import { useVolatilityChartHeaderStyles } from './VolatilityOverviewChart.styles';

interface VolatilityChartHeaderProps {
  rsiValue?: number;
  selectedPeriod: '30D' | '60D' | '90D';
  onPeriodChange: (period: '30D' | '60D' | '90D') => void;
}

const VolatilityChartHeader: React.FC<VolatilityChartHeaderProps> = ({
  rsiValue,
  selectedPeriod,
  onPeriodChange,
}) => {
  const styles = useVolatilityChartHeaderStyles();

  const rsiTitle = rsiValue !== undefined ? `${ChartLabels.RSI_TITLE}: ${rsiValue.toFixed(2)}` : ChartLabels.RSI_TITLE;

  const periods: ('30D' | '60D' | '90D')[] = ['30D', '60D', '90D'];

  return (
    <Box sx={styles.chartHeader}>
      <Typography variant="body2" sx={styles.rsiTitle}>
        {rsiTitle}
      </Typography>

      <Box sx={styles.periodButtonContainer}>
        {periods.map((period) => (
          <Button
            key={period}
            onClick={() => onPeriodChange(period)}
            variant={selectedPeriod === period ? "contained" : "outlined"}
            sx={{
              ...styles.periodButton,
              ...(selectedPeriod === period && styles.periodButtonActive),
            }}
          >
            {period.replace('D', ' Days')}
          </Button>
        ))}
      </Box>
    </Box>
  );
};

export default VolatilityChartHeader;
