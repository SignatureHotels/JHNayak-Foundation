import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatAmount,
  formatPercentageChange,
  formatNumber,
  formatShortDate,
} from '../../../../utils';
import { useStockInsightsLeftCardStyles } from './StockInsights.styles';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useMemo } from 'react';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import {
  PortfolioStocksDetails,
  StocksDetails,
} from '@ef-workspace/shared-utility';

interface StockInsightsLeftCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
}

const StockInsightsLeftCard = ({
  stockId,
  ticker,
}: StockInsightsLeftCardProps) => {
  const styles = useStockInsightsLeftCardStyles();

  const {
    displayPrice,
    displayChangePct,
    displayChangeValue,
    priceDecimals: displayPriceDecimals,
    percentDecimals: displayPercentDecimals,
    changeDecimals: displayChangeDecimals,
    stocksDetails,
  } = useResolvedStockPriceDisplay(stockId, ticker);

  const { data: alerts = [] } = useStockAlerts(stockId, 100, !!stockId);
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);

  const mostRecentAlert = useMemo(() => {
    if (!alerts || alerts.length === 0) return null;
    const sorted = [...alerts].sort((a, b) => {
      const dateA = a.alert_date || a.created_at || '';
      const dateB = b.alert_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
    return sorted[0];
  }, [alerts]);

  const companyName = stocksDetails?.company_name || '...';
  const localCurrency =
    stocksDetails?.local_currency || chartMeta?.local_currency || 'HKD';

  const getChangeColor = (value: number) => {
    if (value > 0) return '#4CAF50';
    if (value < 0) return '#FF5252';
    return '#FFFFFF';
  };

  const alertType =
    mostRecentAlert?.alert_type || COMPONENT_LABELS.VOLATILITY_SPIKE;
  const alertDate =
    mostRecentAlert?.alert_date || mostRecentAlert?.created_at || '';

  const displayTicker =
    stocksDetails?.canonical_ticker || stocksDetails?.ticker || ticker;

  return (
    <Box sx={styles.leftCard}>
      <Box sx={styles.headerLeft}>
        <Typography variant="h6" sx={styles.companyName}>
          {displayTicker ? `${displayTicker} - ` : ''} {companyName}
        </Typography>
        <Typography variant="body2" sx={styles.overlayLabel}>
          {COMPONENT_LABELS.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography variant="h1" sx={styles.mainPrice}>
          {localCurrency} {formatAmount(displayPrice, displayPriceDecimals)}
        </Typography>
        <Box sx={styles.priceChanges}>
          <Typography
            variant="body2"
            sx={{
              ...styles.priceChange,
              color: getChangeColor(displayChangeValue),
            }}
          >
            {displayChangeValue >= 0 ? '+' : ''}
            {formatNumber(displayChangeValue, displayChangeDecimals)}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              ...styles.priceChange,
              color: getChangeColor(displayChangePct),
            }}
          >
            {formatPercentageChange(displayChangePct, displayPercentDecimals)}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.alertSection}>
        <Typography variant="body2" sx={styles.alertText}>
          {COMPONENT_LABELS.ALERT}
        </Typography>
        <Typography variant="body2" sx={styles.alertHighlight}>
          {alertType}
        </Typography>
        {alertDate && (
          <Typography variant="body2" sx={styles.alertText}>
            {' '}
            | {formatShortDate(alertDate)}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default StockInsightsLeftCard;
