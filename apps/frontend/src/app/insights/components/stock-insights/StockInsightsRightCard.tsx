import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { formatCurrency } from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsights.styles';
import {
  PortfolioStocksDetails,
  StocksDetails,
} from '@ef-workspace/shared-utility';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';

interface StockInsightsRightCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
}

const StockInsightsRightCard = ({
  stockId,
  ticker,
}: StockInsightsRightCardProps) => {
  const styles = useStockInsightsRightCardStyles();

  const { displayPrice, priceDecimals, stocksDetails } =
    useResolvedStockPriceDisplay(stockId, ticker);

  const lastPriceUsd = stocksDetails?.last_price_usd || 0;
  const localCurrency = stocksDetails?.local_currency || 'HKD';

  return (
    <Box sx={styles.rightCard}>
      <Box sx={styles.currencySection}>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {localCurrency}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValueRed}>
            {formatCurrency(displayPrice, priceDecimals, localCurrency)}
          </Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography variant="body2" sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography variant="body2" sx={styles.currencyValue}>
            {formatCurrency(lastPriceUsd)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;
