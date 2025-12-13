import { Box, Typography } from '@mui/material';
import {
  COMPONENT_LABELS,
} from '../../utils/constants';
import { formatCurrency } from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsights.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';

interface StockInsightsRightCardProps {
  stockId: number;
  ticker?: string;
  stockData?: any;
}

const StockInsightsRightCard = ({ stockId, ticker }: StockInsightsRightCardProps) => {
  const styles = useStockInsightsRightCardStyles();

  // Fetch stock details using ticker
  const { data: stocksDetails, isLoading } = useStocksDetails(ticker || '', !!ticker);

  // Use API data
  const lastPriceLocal = stocksDetails?.last_price_local_curr || 0;
  const lastPriceUsd = stocksDetails?.last_price_usd || 0;
  const localCurrency = stocksDetails?.local_currency || 'HKD';

  return (
    <Box sx={styles.rightCard}>
      <Box sx={styles.currencySection}>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {localCurrency}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValueRed}>{formatCurrency(lastPriceLocal)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValue}>{formatCurrency(lastPriceUsd)}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;
