import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatAmount,
  formatPercentageChange,
  formatNumber,
  formatCurrency,
} from '../../../../utils';
import { useStockInsightsLeftCardStyles } from './StockInsights.styles';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';

interface StockInsightsLeftCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | null;
}

const StockInsightsLeftCard = ({ stockId, ticker, stockData }: StockInsightsLeftCardProps) => {
  const styles = useStockInsightsLeftCardStyles();

  // TODO: Replace mock data with API call using stockId
  // For now, use stockData if available, otherwise use mock values
  const companyName = stockData?.company_name || 'Microport Scientific Corporation';
  const lastPrice = stockData?.last_price_usd || 160;
  const dayChange = stockData?.day_price_change_pct || 0.26;
  const dayChangeValue = stockData?.day_price_change_pct ? (lastPrice * dayChange / 100) : 2.24;

  return (
    <Box sx={styles.leftCard}>
      <Box sx={styles.headerLeft}>
        <Typography variant="h6" sx={styles.companyName}>
          {companyName}
        </Typography>
        <Typography variant="body2" sx={styles.overlayLabel}>
          {COMPONENT_LABELS.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography variant="h1" sx={styles.mainPrice}>
          HKD {formatAmount(lastPrice, 0)}
        </Typography>
        <Box sx={styles.priceChanges}>
          <Typography variant="body2" sx={styles.priceChange}>
            {dayChangeValue >= 0 ? '+' : ''}{formatNumber(dayChangeValue, 2)}
          </Typography>
          <Typography variant="body2" sx={styles.priceChange}>
            {formatPercentageChange(dayChange)}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.alertSection}>
        <Typography variant="body2" sx={styles.alertText}>{COMPONENT_LABELS.ALERT}</Typography>
        <Typography variant="body2" sx={styles.alertHighlight}>
          {COMPONENT_LABELS.VOLATILITY_SPIKE}
        </Typography>
        <Typography variant="body2" sx={styles.alertText}>| 19:59 04/26 EDT</Typography>
      </Box>
    </Box>
  );
};

export default StockInsightsLeftCard;
