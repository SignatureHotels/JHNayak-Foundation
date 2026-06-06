import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  formatCurrency,
  getPriceDisplayDecimals,
  resolvePriceWithYfinanceFallback,
} from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsights.styles';
import {
  PortfolioStocksDetails,
  StocksDetails,
} from '@ef-workspace/shared-utility';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';

import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useMemo } from 'react';

import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';

interface StockInsightsRightCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
}

const toPositivePrice = (value: number | string | null | undefined) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue > 0
    ? numericValue
    : undefined;
};

const StockInsightsRightCard = ({
  stockId,
  ticker,
  stockData,
}: StockInsightsRightCardProps) => {
  const styles = useStockInsightsRightCardStyles();

  // Fetch stock details using ticker
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);

  // Chart metadata (symbols, currency)
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const stockSymbol = chartMeta?.stock_ticker;

  // Realtime (intraday) prices for live header
  const { data: realtimeBySymbol } = useRealtimePrices(
    stockSymbol ? [stockSymbol] : [],
    !!stockSymbol
  );

  // After-market prices
  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);

  const mostRecentRealtime = useMemo(() => {
    if (!stockSymbol) return undefined;
    const arr = realtimeBySymbol?.[stockSymbol];
    if (!arr || arr.length === 0) return undefined;

    // Sort by date to ensure we get the true latest
    return [...arr]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [realtimeBySymbol, stockSymbol]);

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    // Sort by date to ensure we get the true latest
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  // Historical EOD for consistent "Closing Price" display
  // We fetch a small range (e.g. 5 days) to ensure we get the latest close
  const symbols = useMemo(
    () => (stockSymbol ? [stockSymbol] : []),
    [stockSymbol]
  );
  const { data: historicalData } = useHistoricalPriceEod(
    symbols,
    5,
    !!stockSymbol
  );

  const latestEodPrice = useMemo(() => {
    if (!stockSymbol) return undefined;
    const arr = historicalData?.[stockSymbol];
    if (!arr || arr.length === 0) return undefined;

    // Data from hook is usually sorted or we can trust the last one from backend for EOD
    // But safety sort just in case
    // Note: EOD record uses .date (string)
    const sorted = [...arr].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sorted.pop();
  }, [historicalData, stockSymbol]);

  // Use API data
  // Prioritize Realtime > AfterMarket > Historical EOD > Details Last Price
  const eodPrice = latestEodPrice?.close;
  const afterMarketPrice = mostRecentAfterMarket?.off_market_price;
  const livePrice = mostRecentRealtime?.close;
  const fallbackPrice = resolvePriceWithYfinanceFallback(
    stocksDetails?.last_price_local_curr,
    stocksDetails?.yfinance_closing_price
  );
  const lastPriceLocal =
    toPositivePrice(livePrice) ??
    toPositivePrice(afterMarketPrice) ??
    toPositivePrice(eodPrice) ??
    fallbackPrice;
  const priceDecimals = getPriceDisplayDecimals(lastPriceLocal);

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
            {formatCurrency(lastPriceLocal, priceDecimals, localCurrency)}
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
