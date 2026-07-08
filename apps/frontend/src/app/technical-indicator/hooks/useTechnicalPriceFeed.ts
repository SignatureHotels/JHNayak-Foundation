import { useEffect, useMemo, useState } from 'react';
import { useHistoricalPriceEod } from '../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../api-hooks/insights/useRealtimePrices';
import { useStockChartMetadata } from '../../../api-hooks/insights/useStockChartMetadata';
import { useStockFromTicker } from '../../../hooks/useStockFromTicker';
import { resolveFmpSessionPrice } from '../../../utils';
import { normalizeTickerForInsights } from '../../../utils/normalizeTickerForInsights';
import {
  getEodRowsForSymbol,
  getLatestEodDateKey,
  getLatestRealtimeDateKey,
  getRealtimeRowsForSymbol,
  hasRealtimeRowsForDate,
  uniqueSymbolCandidates,
} from '../../insights/utils/chart-price-helpers';
import { buildStockSessionInput } from '../../portfolio/utils/exchangeSession.config';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  getMarketSessionForInsights,
  getTradingDateKey,
  isStockMarketOpen,
  resolveActiveExchangeSession,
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
  const listingTicker = stockData?.ticker?.trim() || '';
  const canonicalTicker = stockData?.canonical_ticker?.trim() || '';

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
        listingTicker,
        stockData?.ticker,
        fallbackStockTicker,
        effectiveTicker,
        ticker,
        canonicalTicker,
      ]),
    [
      chartMeta?.stock_ticker,
      listingTicker,
      stockData?.ticker,
      fallbackStockTicker,
      effectiveTicker,
      ticker,
      canonicalTicker,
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
    canonicalTicker ||
    listingTicker ||
    fallbackStockTicker ||
    effectiveTicker ||
    'Stock';

  const fmpSymbol = listingTicker || chartMeta?.stock_ticker || fallbackStockTicker;

  const sessionInput = useMemo(
    () =>
      stockData
        ? buildStockSessionInput({
          ticker: stockData.ticker,
          exchange:
            'exchange' in stockData ? stockData.exchange : undefined,
          country_name_display: stockData.country_name_display,
          country_name: stockData.country_name,
        })
        : {
          ticker: listingTicker || effectiveTicker || '',
          countryNameDisplay: undefined,
          countryName: undefined,
        },
    [effectiveTicker, listingTicker, stockData]
  );

  const isMarketOpen = useMemo(() => {
    void sessionClock;
    return isStockMarketOpen(sessionInput);
  }, [sessionClock, sessionInput]);

  const exchangeSession = useMemo(
    () => resolveActiveExchangeSession(sessionInput),
    [sessionInput]
  );

  const tradingDateKey = useMemo(() => {
    void sessionClock;
    return getTradingDateKey(exchangeSession);
  }, [exchangeSession, sessionClock]);

  const fmpSession = useMemo(
    () =>
      resolveFmpSessionPrice(
        isMarketOpen ? realtimeBySymbol?.[fmpSymbol] : undefined,
        eodBySymbol[fmpSymbol],
        isMarketOpen
      ),
    [eodBySymbol, fmpSymbol, isMarketOpen, realtimeBySymbol]
  );

  const hasLiveIntraday =
    fmpSession.status === 'ok' && fmpSession.source !== 'none';
  const livePrice = fmpSession.currentPrice;
  const liveChangePct = fmpSession.percentChange;
  const liveChangeValue = fmpSession.priceChange;
  const chartSessionDateKey = useMemo(() => {
    if (
      tradingDateKey &&
      hasRealtimeRowsForDate(
        realtimeBySymbol,
        chartMeta?.stock_ticker,
        tradingDateKey,
        symbolCandidates
      )
    ) {
      return tradingDateKey;
    }

    return latestIntradayDateKey || getLatestEodDateKey(eodBySymbol, symbolCandidates);
  }, [chartMeta?.stock_ticker, eodBySymbol, latestIntradayDateKey, realtimeBySymbol, symbolCandidates, tradingDateKey]);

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
        chartSessionDateKey,
        intradaySession
      ),
    [chartSessionDateKey, intradaySession, rawRealtimeRows]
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
    chartSessionDateKey,
    displaySymbol,
    intradaySession,
    hasLiveIntraday,
    livePrice,
    liveChangePct,
    liveChangeValue,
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
