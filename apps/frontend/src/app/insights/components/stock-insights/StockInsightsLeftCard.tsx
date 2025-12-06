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
        <Typography sx={styles.companyName}>
          {companyName}
        </Typography>
        <Typography sx={styles.overlayLabel}>
          {COMPONENT_LABELS.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography sx={styles.mainPrice}>
          HKD {formatAmount(lastPrice, 0)}
        </Typography>
        <Box sx={styles.priceChanges}>
          <Typography sx={styles.priceChange}>
            {dayChangeValue >= 0 ? '+' : ''}{formatNumber(dayChangeValue, 2)}
          </Typography>
          <Typography sx={styles.priceChange}>
            {formatPercentageChange(dayChange)}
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
