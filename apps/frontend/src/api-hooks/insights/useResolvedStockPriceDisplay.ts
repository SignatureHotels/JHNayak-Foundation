import { useMemo } from 'react';
import {
  calculateIntradayChange,
  hasFreshIntradayPrice,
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
} from '../../app/portfolio/utils/equityMarketSession';

export const useResolvedStockPriceDisplay = (
  stockId: number,
  ticker?: string
) => {
  const { data: stocksDetails } = useStocksDetails(ticker || '', !!ticker);
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const stockSymbol = chartMeta?.stock_ticker;

  const symbols = useMemo(
    () => (stockSymbol ? [stockSymbol] : []),
    [stockSymbol]
  );

  const { data: realtimeBySymbol } = useRealtimePrices(
    symbols,
    !!stockSymbol,
    {
      refetchInterval: INTRADAY_LIVE_REFETCH_MS,
      refetchIntervalInBackground: false,
      staleTime: INTRADAY_LIVE_STALE_TIME_MS,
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

  const hasLiveIntraday =
    calcStatus === 'ok' &&
    hasFreshIntradayPrice(
      realtimeBySymbol?.[stockSymbol || ''],
      historicalData[stockSymbol || '']
    );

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
