import { Box, Typography } from '@mui/material';
import {
  COMPONENT_LABELS,
} from '../../utils/constants';
import { formatCurrency } from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsights.styles';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';

interface StockInsightsRightCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | null;
}

const StockInsightsRightCard = ({ stockId, ticker, stockData }: StockInsightsRightCardProps) => {
  const styles = useStockInsightsRightCardStyles();

  // TODO: Replace mock data with API call using stockId
  // For now, use stockData if available, otherwise use mock values
  const lastPrice = stockData?.last_price_usd || 160;
  const hkdPrice = stockData?.last_price_usd ? (stockData.last_price_usd * 0.8) : 129; // Mock conversion
  const usdPrice1 = lastPrice;
  const usdPrice2 = stockData?.last_price_usd ? (stockData.last_price_usd * 0.68) : 109; // Mock conversion

  return (
    <Box sx={styles.rightCard}>
      <Box sx={styles.currencySection}>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_HKD}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValueRed}>{formatCurrency(hkdPrice)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValue}>{formatCurrency(usdPrice1)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValue}>{formatCurrency(usdPrice2)}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;
