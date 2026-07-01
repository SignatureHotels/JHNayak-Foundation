import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  calculateIntradayChange,
  formatCurrency,
  resolveStockPriceDisplay,
} from '../../../../utils';
import { useStockInsightsRightCardStyles } from './StockInsights.styles';
import {
  PortfolioStocksDetails,
  StocksDetails,
} from '@ef-workspace/shared-utility';
import { useEffect, useMemo, useState } from 'react';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  shouldPollIntradayForInsights,
} from '../../../portfolio/utils/equityMarketSession';

interface StockInsightsRightCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
}

const StockInsightsRightCard = ({
  stockId,
  ticker,
  stockData: _stockData,
}: StockInsightsRightCardProps) => {
  const styles = useStockInsightsRightCardStyles();

  // Fetch stock details using ticker
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);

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

  // After-market prices
  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);

  const symbols = useMemo(
    () => (stockSymbol ? [stockSymbol] : []),
    [stockSymbol]
  );

  const { data: historicalData = {} } = useHistoricalPriceEod(
    symbols,
    7,
    !!stockSymbol
  );

  const { data: realtimeBySymbol } = useRealtimePrices(
    symbols,
    !!stockSymbol,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_LIVE_STALE_TIME_MS : 60_000,
    }
  );

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  const mostRecentAfterMarketPrice = mostRecentAfterMarket?.off_market_price;

  const {
    currentPrice: calculatedPrice,
    priceChange: calculatedChangeValue,
    percentChange: calculatedChangePct,
    status: calcStatus,
  } = useMemo(
    () =>
      calculateIntradayChange(
        realtimeBySymbol?.[stockSymbol || ''],
        historicalData[stockSymbol || '']
      ),
    [realtimeBySymbol, historicalData, stockSymbol]
  );

  const hasLiveIntraday = calcStatus === 'ok';

  const {
    displayPrice,
    displayChangePct,
    displayChangeValue,
    priceDecimals,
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
    afterMarketPrice: mostRecentAfterMarketPrice,
    hasLiveIntraday,
  });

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
