import { useEffect, useMemo, useState } from 'react';
import {
  calculateIntradayChange,
  resolveStockPriceDisplay,
} from '../../utils';
import { useAfterMarketData } from './useAfterMarketData';
import { useHistoricalPriceEod } from './useHistoricalPriceEod';
import { useRealtimePrices } from './useRealtimePrices';
import { useStockChartMetadata } from './useStockChartMetadata';
import { useStocksDetails } from './useStocksDetails';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  shouldPollIntradayForInsights,
} from '../../app/portfolio/utils/equityMarketSession';

export const useResolvedStockPriceDisplay = (
  stockId: number,
  ticker?: string
) => {
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);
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

  const symbols = useMemo(
    () => (stockSymbol ? [stockSymbol] : []),
    [stockSymbol]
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

  const { data: historicalData = {} } = useHistoricalPriceEod(
    symbols,
    7,
    !!stockSymbol
  );

  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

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

  return {
    ...resolveStockPriceDisplay({
      price: stocksDetails?.last_price_local_curr,
      yfinanceClosingPrice: stocksDetails?.yfinance_closing_price,
      dayPriceChangePct: stocksDetails?.day_price_change_pct,
      yfinanceChangePct: stocksDetails?.yfinance_close_price_change_pct,
      dayPriceChange: stocksDetails?.day_price_change_local_curr,
      yfinancePriceChange: stocksDetails?.yfinance_close_price_change,
      livePrice: calculatedPrice,
      liveChangePct: calculatedChangePct,
      liveChangeValue: calculatedChangeValue,
      afterMarketPrice: mostRecentAfterMarket?.off_market_price,
      hasLiveIntraday,
    }),
    hasLiveIntraday,
  };
};
