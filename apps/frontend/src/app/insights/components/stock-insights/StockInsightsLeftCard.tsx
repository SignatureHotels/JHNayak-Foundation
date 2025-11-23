import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatAmount,
  formatPercentageChange,
  formatNumber,
} from '../../../../utils';
import { useStockInsightsLeftCardStyles } from './StockInsightsLeftCard.styles';

const StockInsightsLeftCard = () => {
  const styles = useStockInsightsLeftCardStyles();

  return (
    <Box sx={styles.leftCard}>
      <Box sx={styles.headerLeft}>
        <Typography sx={styles.companyName}>
          Microport Scientific Corporation
        </Typography>
        <Typography sx={styles.overlayLabel}>
          {COMPONENT_LABELS.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography sx={styles.mainPrice}>
          HKD {formatAmount(160, 0)}
        </Typography>
        <Box sx={styles.priceChanges}>
          <Typography sx={styles.priceChange}>
            +{formatNumber(2.24, 2)}
          </Typography>
          <Typography sx={styles.priceChange}>
            {formatPercentageChange(0.26)}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.alertSection}>
        <Typography sx={styles.alertText}>{COMPONENT_LABELS.ALERT}</Typography>
        <Typography sx={styles.alertHighlight}>
          {COMPONENT_LABELS.VOLATILITY_SPIKE}
        </Typography>
        <Typography sx={styles.alertText}>| 19:59 04/26 EDT</Typography>
      </Box>
    </Box>
  );
};

export default StockInsightsLeftCard;
