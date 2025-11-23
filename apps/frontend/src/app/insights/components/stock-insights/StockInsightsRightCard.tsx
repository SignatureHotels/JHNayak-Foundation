import { Box, Typography } from '@mui/material';
import {
  COMPONENT_LABELS,
} from '../../utils/constants';
import { formatCurrency } from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsightsRightCard.styles';

const StockInsightsRightCard = () => {
  const styles = useStockInsightsRightCardStyles();

  return (
    <Box sx={styles.rightCard}>
      <Box sx={styles.currencySection}>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_HKD}
          </Typography>
          <Typography sx={styles.currencyValueRed}>{formatCurrency(129)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>{formatCurrency(160)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>{formatCurrency(109)}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;
