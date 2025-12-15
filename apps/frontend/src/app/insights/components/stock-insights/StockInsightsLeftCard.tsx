import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatAmount,
  formatPercentageChange,
  formatNumber,
  formatShortDate,
} from '../../../../utils';
import { useStockInsightsLeftCardStyles } from './StockInsights.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useMemo } from 'react';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';

interface StockInsightsLeftCardProps {
  stockId: number;
  ticker?: string;
  stockData?: unknown;
}

const StockInsightsLeftCard = ({
  stockId,
  ticker,
}: StockInsightsLeftCardProps) => {
  const styles = useStockInsightsLeftCardStyles();

  // Fetch stock details using ticker
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);

  // Fetch alerts to get the most recent alert_type
  const { data: alerts = [] } = useStockAlerts(stockId, !!stockId);

  // Chart metadata (symbols, currency)
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const stockSymbol = chartMeta?.stock_ticker;

  // Realtime (intraday) prices for live header
  const { data: realtimeBySymbol } = useRealtimePrices(
    stockSymbol ? [stockSymbol] : [],
    !!stockSymbol
  );

  // Latest EOD (fallback) for price/change%
  const { data: eodBySymbol = {} } = useHistoricalPriceEod(
    stockSymbol ? [stockSymbol] : [],
    7, // fetch recent days for fallback
    !!stockSymbol
  );

  // Get the most recent alert (already sorted by date in useStockAlerts)
  const mostRecentAlert = useMemo(() => {
    if (!alerts || alerts.length === 0) return null;
    // Sort by date (newest first) - same logic as Alerts component
    const sorted = [...alerts].sort((a, b) => {
      const dateA = a.alert_date || a.created_at || '';
      const dateB = b.alert_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
    return sorted[0];
  }, [alerts]);

  // Use API data or fallback to defaults
  const companyName =
    stocksDetails?.company_name || 'Microport Scientific Corporation';

  const mostRecentRealtime = useMemo(() => {
    if (!stockSymbol) return undefined;
    const arr = realtimeBySymbol?.[stockSymbol];
    return arr && arr.length > 0 ? arr[arr.length - 1] : undefined;
  }, [realtimeBySymbol, stockSymbol]);

  const prevRealtime = useMemo(() => {
    if (!stockSymbol) return undefined;
    const arr = realtimeBySymbol?.[stockSymbol];
    return arr && arr.length > 1 ? arr[arr.length - 2] : undefined;
  }, [realtimeBySymbol, stockSymbol]);

  const latestEod = useMemo(() => {
    if (!stockSymbol) return undefined;
    const arr = eodBySymbol[stockSymbol];
    if (!Array.isArray(arr) || arr.length === 0) return undefined;
    const sorted = [...arr].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    return sorted[0];
  }, [eodBySymbol, stockSymbol]);

  const livePrice = mostRecentRealtime?.close;
  const liveChangeValue =
    mostRecentRealtime && prevRealtime
      ? mostRecentRealtime.close - prevRealtime.close
      : undefined;
  const liveChangePct =
    mostRecentRealtime && prevRealtime && prevRealtime.close
      ? ((mostRecentRealtime.close - prevRealtime.close) / prevRealtime.close) *
        100
      : undefined;

  const eodPrice = latestEod?.close ?? undefined;
  const eodChangeValue =
    typeof latestEod?.change === 'number' ? latestEod.change : undefined;
  const eodChangePct =
    typeof latestEod?.changePercent === 'number'
      ? latestEod.changePercent
      : undefined;

  const fallbackPrice = stocksDetails?.last_price_local_curr || 0;
  const fallbackChangePct = stocksDetails?.day_price_change_pct || 0;
  const fallbackChangeValue = stocksDetails?.day_price_change_local_curr || 0;

  const displayPrice = livePrice ?? eodPrice ?? fallbackPrice;
  const displayChangeValue =
    liveChangeValue ?? eodChangeValue ?? fallbackChangeValue;
  const displayChangePct = liveChangePct ?? eodChangePct ?? fallbackChangePct;

  const localCurrency =
    stocksDetails?.local_currency || chartMeta?.local_currency || 'HKD';

  // Get alert type and date from most recent alert
  const alertType =
    mostRecentAlert?.alert_type || COMPONENT_LABELS.VOLATILITY_SPIKE;
  const alertDate =
    mostRecentAlert?.alert_date || mostRecentAlert?.created_at || '';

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
          {localCurrency} {formatAmount(displayPrice, 0)}
        </Typography>
        <Box sx={styles.priceChanges}>
          <Typography variant="body2" sx={styles.priceChange}>
            {displayChangeValue >= 0 ? '+' : ''}
            {formatNumber(displayChangeValue, 2)}
          </Typography>
          <Typography variant="body2" sx={styles.priceChange}>
            {formatPercentageChange(displayChangePct)}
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
