import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { ICellRendererParams } from 'ag-grid-community';
import { themeColors } from '../../../../theme/palette';

interface PriceCellRendererProps extends ICellRendererParams {
  value: number;
}

const usePriceCellRendererStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      height: '100%',
    },
  };
};

const PriceCellRenderer = ({ value }: PriceCellRendererProps) => {
  const styles = usePriceCellRendererStyles();
  const isPositive = value > 0;
  // Format as percentage: if value is between -1 and 1, treat as decimal (0.024 = 2.4%)
  // Otherwise treat as percentage points already (56.89 = 56.9%)
  const formattedValue = Math.abs(value) < 1 && value !== 0
    ? `${(value * 100).toFixed(1)}%` 
    : `${value.toFixed(1)}%`;
  const displayValue = isPositive ? `+${formattedValue}` : formattedValue;
  
  return (
    <Box sx={styles.root}>
      <Icon
        path={isPositive ? mdiTrendingUp : mdiTrendingDown}
        size={1}
        color={isPositive ? themeColors.green : themeColors.red}
      />
      <Typography variant="body1" color={isPositive ? 'greenText' : 'redText'}>
        {displayValue}
      </Typography>
    </Box>
  );
};

export default PriceCellRenderer;
