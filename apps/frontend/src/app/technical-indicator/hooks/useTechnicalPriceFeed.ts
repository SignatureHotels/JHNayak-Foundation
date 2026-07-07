import { useEffect, useMemo, useState } from 'react';
import { useHistoricalPriceEod } from '../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../api-hooks/insights/useRealtimePrices';
import { useStockChartMetadata } from '../../../api-hooks/insights/useStockChartMetadata';
import { useStockFromTicker } from '../../../hooks/useStockFromTicker';
import { resolveFmpSessionPrice } from '../../../utils';
import { normalizeTickerForInsights } from '../../../utils/normalizeTickerForInsights';
import { StocksDetails } from '@ef-workspace/shared-utility';
import {
  getEodRowsForSymbol,
  getLatestEodDateKey,
  getLatestRealtimeDateKey,
  getRealtimeRowsForSymbol,
  hasRealtimeRowsForDate,
  uniqueSymbolCandidates,
} from '../../insights/utils/chart-price-helpers';
import { buildStockSessionInput } from '../../portfolio/utils/exchangeSession.config';
import type { StockSessionInput } from '../../portfolio/utils/exchangeSession.config';
import {
  INTRADAY_LIVE_REFETCH_MS,
  getMarketSessionForInsights,
  getTradingDateKey,
  isStockMarketOpen,
  resolveActiveExchangeSession,
  shouldPollIntradayForInsights,
} from '../../portfolio/utils/equityMarketSession';
import type { SessionDef } from '../../portfolio/utils/equityMarketSession';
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

  const sessionInput = useMemo<StockSessionInput>(() => {
    if (stockData) {
      return buildStockSessionInput({
        ticker: stockData.ticker,
        exchange:
          'exchange' in stockData
            ? (stockData as StocksDetails).exchange
            : undefined,
        country_name_display: stockData.country_name_display,
        country_name: stockData.country_name,
      });
    }
    return {
      ticker: effectiveTicker || ticker || '',
      countryNameDisplay: undefined,
      countryName: undefined,
    };
  }, [stockData, effectiveTicker, ticker]);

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
    return shouldPollIntradayForInsights(sessionInput);
  }, [sessionClock, sessionInput]);

  const isMarketOpen = useMemo(() => {
    void sessionClock;
    return isStockMarketOpen(sessionInput);
  }, [sessionClock, sessionInput]);

  const priceFetchEnabled =
    canFetchPrices && (!shouldFetchWhenInView || chartMetaInView);

  // Fetch 1-min bars for 1D chart history even when closed; poll only while session open.
  const realtimeQueryEnabled = priceFetchEnabled && fetchRealtime;

  const {
    data: realtimeBySymbol,
    isFetching: realtimeFetching,
    isLoading: realtimeLoading,
  } = useRealtimePrices(
    mainSymbolList,
    realtimeQueryEnabled,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    },
    false
  );

  const {
    data: eodBySymbol = {},
    isFetching: eodFetching,
    isLoading: eodLoading,
  } = useHistoricalPriceEod(
    mainSymbolList,
    eodDays,
    priceFetchEnabled,
    false
  );

  const rawRealtimeRows = useMemo(
    () => getRealtimeRowsForSymbol(realtimeBySymbol, symbolCandidates),
    [realtimeBySymbol, symbolCandidates]
  );

  const rawEodRows = useMemo(
    () => getEodRowsForSymbol(eodBySymbol, symbolCandidates),
    [eodBySymbol, symbolCandidates]
  );

  const sessionRealtimeRows = isMarketOpen ? rawRealtimeRows : undefined;

  const fmpSession = useMemo(
    () =>
      resolveFmpSessionPrice(sessionRealtimeRows, rawEodRows, isMarketOpen),
    [sessionRealtimeRows, rawEodRows, isMarketOpen]
  );

  const hasLiveIntraday =
    fmpSession.status === 'ok' && fmpSession.source !== 'none';

  const latestIntradayDateKey = useMemo(
    () =>
      getLatestRealtimeDateKey(
        realtimeBySymbol,
        chartMeta?.stock_ticker,
        symbolCandidates
      ),
    [chartMeta?.stock_ticker, realtimeBySymbol, symbolCandidates]
  );

  const exchangeSession = useMemo(
    () => resolveActiveExchangeSession(sessionInput),
    [sessionInput]
  );

  const tradingDateKey = useMemo(() => {
    void sessionClock;
    return getTradingDateKey(exchangeSession);
  }, [exchangeSession, sessionClock]);

  /** 1D chart session: today when 1-min bars exist; otherwise last session with bars. */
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
    return (
      latestIntradayDateKey ||
      getLatestEodDateKey(eodBySymbol, symbolCandidates)
    );
  }, [
    tradingDateKey,
    realtimeBySymbol,
    chartMeta?.stock_ticker,
    symbolCandidates,
    latestIntradayDateKey,
    eodBySymbol,
  ]);

  const displaySymbol =
    chartMeta?.stock_ticker ||
    stockData?.ticker?.trim() ||
    fallbackStockTicker ||
    effectiveTicker ||
    'Stock';

  const intradaySession = useMemo((): SessionDef | null => {
    if (exchangeSession) {
      return {
        timeZone: exchangeSession.timeZone,
        open: exchangeSession.open,
        close: exchangeSession.close,
      };
    }
    return getMarketSessionForInsights(
      sessionInput.countryNameDisplay || sessionInput.countryName,
      sessionInput.ticker
    );
  }, [exchangeSession, sessionInput]);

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
    sessionInput,
    pollIntraday,
    isMarketOpen,
    hasLiveIntraday,
    fmpSession,
    livePrice: fmpSession.currentPrice,
    liveChangePct: fmpSession.percentChange,
    liveChangeValue: fmpSession.priceChange,
    realtimeBySymbol,
    eodBySymbol,
    rawRealtimeRows,
    rawEodRows,
    latestIntradayDateKey,
    chartSessionDateKey,
    tradingDateKey,
    displaySymbol,
    intradaySession,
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
