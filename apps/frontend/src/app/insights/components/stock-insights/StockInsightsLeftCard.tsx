import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatAmount,
  formatPercentageChange,
  formatNumber,
  formatShortDate,
  calculateIntradayChange,
  resolveStockPriceDisplay,
} from '../../../../utils';
import { useStockInsightsLeftCardStyles } from './StockInsights.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useEffect, useMemo, useState } from 'react';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';

import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import {
  PortfolioStocksDetails,
  StocksDetails,
} from '@ef-workspace/shared-utility';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  shouldPollIntradayForInsights,
} from '../../../portfolio/utils/equityMarketSession';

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

  // Fetch stock details using ticker
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);

  // Fetch alerts to get the most recent alert_type
  const { data: alerts = [] } = useStockAlerts(stockId, 100, !!stockId);

  // Chart metadata (symbols, currency)
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const stockSymbol = chartMeta?.stock_ticker;

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForInsights(
      stocksDetails?.country_name_display || stocksDetails?.country_name
    );
  }, [
    sessionClock,
    stocksDetails?.country_name_display,
    stocksDetails?.country_name,
  ]);

  // Realtime (1m) prices for the active stock analysis page.
  const { data: realtimeBySymbol } = useRealtimePrices(
    stockSymbol ? [stockSymbol] : [],
    !!stockSymbol,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_LIVE_STALE_TIME_MS : 60_000,
    }
  );

  // After-market prices
  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);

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
  const companyName = stocksDetails?.company_name || '...';

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    // Sort by date to ensure we get the true latest
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  const afterMarketPrice = mostRecentAfterMarket?.off_market_price;

  // New calculation logic
  const {
    currentPrice: calculatedPrice,
    priceChange: calculatedChangeValue,
    percentChange: calculatedChangePct,
    status: calcStatus,
  } = useMemo(() => {
    return calculateIntradayChange(
      realtimeBySymbol?.[stockSymbol || ''],
      eodBySymbol[stockSymbol || '']
    );
  }, [realtimeBySymbol, eodBySymbol, stockSymbol]);

  // Match GlobalSearchOverlay: use FMP-derived price when calculation succeeds.
  const hasLiveIntraday = calcStatus === 'ok';
  const {
    displayPrice,
    displayChangePct,
    displayChangeValue,
    priceDecimals: displayPriceDecimals,
    percentDecimals: displayPercentDecimals,
    changeDecimals: displayChangeDecimals,
  } = resolveStockPriceDisplay({
    price: stocksDetails?.last_price_local_curr,
    yfinanceClosingPrice: stocksDetails?.yfinance_closing_price,
    dayPriceChangePct: stocksDetails?.day_price_change_pct,
    yfinanceChangePct: stocksDetails?.yfinance_close_price_change_pct,
    dayPriceChange: stocksDetails?.day_price_change_local_curr,
    yfinancePriceChange: stocksDetails?.yfinance_close_price_change,
    livePrice: calculatedPrice,
    liveChangePct: calculatedChangePct,
    liveChangeValue: calculatedChangeValue,
    afterMarketPrice,
    hasLiveIntraday,
  });

  // Color logic for price change: Green for positive, Red for negative, White for neutral
  const getChangeColor = (value: number) => {
    if (value > 0) return '#4CAF50'; // Green
    if (value < 0) return '#FF5252'; // Red
    return '#FFFFFF'; // Neutral (White)
  };

  const localCurrency =
    stocksDetails?.local_currency || chartMeta?.local_currency || 'HKD';

  // Get alert type and date from most recent alert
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
