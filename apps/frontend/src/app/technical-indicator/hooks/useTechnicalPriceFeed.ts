import { useEffect, useMemo, useState } from 'react';
import { useHistoricalPriceEod } from '../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../api-hooks/insights/useRealtimePrices';
import { useStockChartMetadata } from '../../../api-hooks/insights/useStockChartMetadata';
import { useStockFromTicker } from '../../../hooks/useStockFromTicker';
import { normalizeTickerForInsights } from '../../../utils/normalizeTickerForInsights';
import {
  getEodRowsForSymbol,
  getLatestRealtimeDateKey,
  getRealtimeRowsForSymbol,
  uniqueSymbolCandidates,
} from '../../insights/utils/chart-price-helpers';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  getMarketSessionForInsights,
  shouldPollIntradayForInsights,
} from '../../portfolio/utils/equityMarketSession';
import {
  computeSessionVolume,
  getLatestEodVolume,
} from '../components/technical-chart/chartUtils';

type UseTechnicalPriceFeedOptions = {
  eodDays?: number;
  fetchRealtime?: boolean;
  shouldFetchWhenInView?: boolean;
};

export const useTechnicalPriceFeed = ({
  eodDays = 7,
  fetchRealtime = true,
  shouldFetchWhenInView = false,
}: UseTechnicalPriceFeedOptions = {}) => {
  const { stockId, stockData, ticker, providerTicker } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;
  const fallbackStockTicker = useMemo(
    () => normalizeTickerForInsights(effectiveTicker),
    [effectiveTicker]
  );
  const canFetch = Boolean(effectiveTicker);

  const {
    data: chartMeta,
    ref: chartMetaRef,
    inView: chartMetaInView,
  } = useStockChartMetadata(
    effectiveTicker || '',
    canFetch,
    shouldFetchWhenInView
  );

  const mainSymbolList = useMemo(
    () =>
      uniqueSymbolCandidates([
        chartMeta?.stock_ticker,
        stockData?.ticker,
        fallbackStockTicker,
        effectiveTicker,
        ticker,
      ]),
    [
      chartMeta?.stock_ticker,
      stockData?.ticker,
      fallbackStockTicker,
      effectiveTicker,
      ticker,
    ]
  );

  const symbolCandidates = mainSymbolList;
  const canFetchPrices = canFetch && mainSymbolList.length > 0;

  const [sessionClock, setSessionClock] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setSessionClock((value) => value + 1),
      60_000
    );
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForInsights(
      stockData?.country_name_display || stockData?.country_name
    );
  }, [
    sessionClock,
    stockData?.country_name_display,
    stockData?.country_name,
  ]);

  const priceFetchEnabled =
    canFetchPrices && (!shouldFetchWhenInView || chartMetaInView);

  const {
    data: realtimeBySymbol,
    isFetching: realtimeFetching,
    isLoading: realtimeLoading,
  } = useRealtimePrices(
    mainSymbolList,
    priceFetchEnabled && fetchRealtime,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_LIVE_STALE_TIME_MS : 60_000,
    },
    shouldFetchWhenInView
  );

  const {
    data: eodBySymbol = {},
    isFetching: eodFetching,
    isLoading: eodLoading,
  } = useHistoricalPriceEod(
    mainSymbolList,
    eodDays,
    priceFetchEnabled,
    shouldFetchWhenInView
  );

  const rawRealtimeRows = useMemo(
    () => getRealtimeRowsForSymbol(realtimeBySymbol, symbolCandidates),
    [realtimeBySymbol, symbolCandidates]
  );

  const rawEodRows = useMemo(
    () => getEodRowsForSymbol(eodBySymbol, symbolCandidates),
    [eodBySymbol, symbolCandidates]
  );

  const latestIntradayDateKey = useMemo(
    () =>
      getLatestRealtimeDateKey(
        realtimeBySymbol,
        chartMeta?.stock_ticker,
        symbolCandidates
      ),
    [chartMeta?.stock_ticker, realtimeBySymbol, symbolCandidates]
  );

  const displaySymbol =
    chartMeta?.stock_ticker ||
    stockData?.ticker?.trim() ||
    fallbackStockTicker ||
    effectiveTicker ||
    'Stock';

  const intradaySession = useMemo(
    () =>
      getMarketSessionForInsights(
        stockData?.country_name_display || stockData?.country_name,
        displaySymbol
      ),
    [
      stockData?.country_name_display,
      stockData?.country_name,
      displaySymbol,
    ]
  );

  const sessionVolume = useMemo(
    () =>
      computeSessionVolume(
        rawRealtimeRows,
        latestIntradayDateKey,
        intradaySession
      ),
    [intradaySession, latestIntradayDateKey, rawRealtimeRows]
  );

  const latestEodVolume = useMemo(
    () => getLatestEodVolume(rawEodRows),
    [rawEodRows]
  );

  return {
    stockId,
    stockData,
    ticker: effectiveTicker,
    chartMeta,
    mainSymbolList,
    symbolCandidates,
    canFetchPrices,
    pollIntraday,
    realtimeBySymbol,
    eodBySymbol,
    rawRealtimeRows,
    rawEodRows,
    latestIntradayDateKey,
    displaySymbol,
    sessionVolume,
    latestEodVolume,
    realtimeFetching,
    realtimeLoading,
    eodFetching,
    eodLoading,
    ref: chartMetaRef,
    inView: chartMetaInView,
  };
};
