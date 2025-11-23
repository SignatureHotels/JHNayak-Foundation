import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { ICellRendererParams } from 'ag-grid-community';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { formatPercentageChange, formatPercentageFromDecimal } from '../../../../utils';

interface PriceCellRendererProps extends ICellRendererParams {
  value: number;
}

const usePriceCellRendererStyles = (isPositive: boolean) => {
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      height: '100%',
    },
    iconColor: isPositive ? themeColors.green : themeColors.red,
    textColor: isPositive ? ('greenText' as const) : ('redText' as const),
  };
};

const PriceCellRenderer = ({ value }: PriceCellRendererProps) => {
  const isPositive = value > 0;
  const styles = usePriceCellRendererStyles(isPositive);
  
  // Format as percentage: if value is between -1 and 1, treat as decimal (0.024 = 2.4%)
  // Otherwise treat as percentage points already (56.89 = 56.9%)
  const formattedValue = Math.abs(value) < 1 && value !== 0
    ? formatPercentageFromDecimal(value, 1)
    : formatPercentageChange(value, 1);
  
  return (
    <Box sx={styles.root}>
      <Icon
        path={isPositive ? mdiTrendingUp : mdiTrendingDown}
        size={1}
        color={styles.iconColor}
      />
      <Typography variant="body1" color={styles.textColor}>
        {formattedValue}
      </Typography>
    </Box>
  );
};

export default PriceCellRenderer;
