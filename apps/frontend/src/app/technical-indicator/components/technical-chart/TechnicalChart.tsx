import { useCallback, useEffect, useMemo, useState } from 'react';
import Highcharts from 'highcharts/highstock';
import 'highcharts/indicators/indicators';
import 'highcharts/indicators/bollinger-bands';
import 'highcharts/indicators/macd';
import 'highcharts/indicators/rsi';
import 'highcharts/indicators/vwap';
import 'highcharts/modules/exporting';
import { setHighcharts } from '@highcharts/react/Stock';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import {
  calculateIntradayChange,
  hasFreshIntradayPrice,
  resolveStockPriceDisplay,
} from '../../../../utils';
import {
  getMarketSessionForInsights,
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  shouldPollIntradayForInsights,
} from '../../../portfolio/utils/equityMarketSession';
import {
  DEFAULT_ACTIVE_INDICATORS,
  EOD_DAYS_BY_PERIOD,
  MAX_VISIBLE_CANDLES_BY_PERIOD,
} from './constants';
import TechnicalChartContent from './TechnicalChartContent';
import TechnicalChartModal from './TechnicalChartModal';
import { buildTechnicalChartOptions } from './chartOptions';
import {
  getAverageClose,
  getAutoSupportResistanceLevels,
  getCandleTimestamp,
  filterIntradayCandlesToLatestSession,
  getHistoricalChange,
  normalizeCandle,
} from './chartUtils';
import {
  ChartCandle,
  ChartDisplayMode,
  DrawingClickPosition,
  ChartInteractionMode,
  ChartThemeMode,
  DrawingLine,
  DrawingPoint,
  DrawingSelection,
  IndicatorName,
  PendingTextAnnotation,
  TechnicalChartProps,
  TextAnnotation,
} from './types';

setHighcharts(Highcharts as any);

const sortCandlesByDate = (
  candles: ChartCandle[],
  isIntradayPeriod: boolean
) =>
  candles.sort(
    (a, b) =>
      getCandleTimestamp(a.date, isIntradayPeriod) -
      getCandleTimestamp(b.date, isIntradayPeriod)
  );

const mapRowsToCandles = (rows: unknown, isIntradayPeriod: boolean) => {
  if (!Array.isArray(rows)) return [];

  return sortCandlesByDate(
    rows
      .map((row) => normalizeCandle(row as Record<string, unknown>))
      .filter((row): row is ChartCandle => row !== null),
    isIntradayPeriod
  );
};

const getRowsForSymbol = (
  dataBySymbol: Record<string, unknown> | undefined,
  symbolCandidates: string[]
) => {
  if (!dataBySymbol) return undefined;

  for (const symbol of symbolCandidates) {
    const rows = dataBySymbol[symbol];
    if (Array.isArray(rows)) return rows;
  }

  const normalizedCandidates = new Set(
    symbolCandidates.map((symbol) => symbol.toLowerCase())
  );
  const fallbackEntry = Object.entries(dataBySymbol).find(([symbol]) =>
    normalizedCandidates.has(symbol.toLowerCase())
  );

  return fallbackEntry?.[1];
};

const getLatestDateKeyFromRows = (rows: unknown): string | undefined => {
  if (!Array.isArray(rows) || rows.length === 0) return undefined;

  return rows
    .map((record) =>
      String((record as { date?: string }).date || '').slice(0, 10)
    )
    .filter(Boolean)
    .sort()
    .pop();
};

const filterCandlesToDateKey = (candles: ChartCandle[], dateKey: string) =>
  candles.filter((candle) => candle.date.trim().slice(0, 10) === dateKey);

const TechnicalChart = ({
  selectedPeriod,
  onPeriodChange,
}: TechnicalChartProps) => {
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [chartDisplayMode, setChartDisplayMode] =
    useState<ChartDisplayMode>('candlestick');
  const [chartThemeMode, setChartThemeMode] =
    useState<ChartThemeMode>('dark');
  const [activeIndicators, setActiveIndicators] = useState<Set<IndicatorName>>(
    () => new Set(DEFAULT_ACTIVE_INDICATORS)
  );
  const [activeInteractionMode, setActiveInteractionMode] =
    useState<ChartInteractionMode | null>(null);
  const [pendingDrawingPoint, setPendingDrawingPoint] =
    useState<DrawingPoint | null>(null);
  const [drawingLines, setDrawingLines] = useState<DrawingLine[]>([]);
  const [textAnnotations, setTextAnnotations] = useState<TextAnnotation[]>([]);
  const [pendingTextAnnotation, setPendingTextAnnotation] =
    useState<PendingTextAnnotation | null>(null);
  const [selectedDrawing, setSelectedDrawing] =
    useState<DrawingSelection | null>(null);
  const [sessionClock, setSessionClock] = useState(0);
  const [lastIntradayCandles, setLastIntradayCandles] = useState<ChartCandle[]>(
    []
  );
  const [lastEodCandles, setLastEodCandles] = useState<ChartCandle[]>([]);

  const { stockId, stockData, ticker } = useStockFromTicker();
  const intradaySymbol = stockData?.ticker?.trim() || '';
  const canFetch = Boolean(stockId) && Boolean(ticker);
  const canFetchIntraday = Boolean(stockId) && Boolean(intradaySymbol);
  const { data: chartMeta } = useStockChartMetadata(ticker, canFetch);
  const symbolCandidates = useMemo(
    () =>
      [intradaySymbol, chartMeta?.stock_ticker].filter(
        (symbol): symbol is string => Boolean(symbol)
      ),
    [chartMeta?.stock_ticker, intradaySymbol]
  );
  const isIntradayPeriod = selectedPeriod === '1d';
  const eodDays = isIntradayPeriod
    ? 7
    : EOD_DAYS_BY_PERIOD[selectedPeriod];

  useEffect(() => {
    const id = window.setInterval(
      () => setSessionClock((value) => value + 1),
      60_000
    );
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setDrawingLines([]);
    setTextAnnotations([]);
    setSelectedDrawing(null);
    setPendingDrawingPoint(null);
    setPendingTextAnnotation(null);
    setActiveInteractionMode(null);
  }, [selectedPeriod]);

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

  const {
    data: realtimeBySymbol,
    isFetching: realtimeFetching,
    isLoading: realtimeLoading,
  } =
    useRealtimePrices(
      canFetchIntraday ? [intradaySymbol] : [],
      canFetchIntraday && isIntradayPeriod,
      {
        refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
        refetchIntervalInBackground: false,
        staleTime: pollIntraday ? INTRADAY_LIVE_STALE_TIME_MS : 60_000,
      }
    );
  const {
    data: eodBySymbol = {},
    isFetching: eodFetching,
    isLoading: eodLoading,
  } =
    useHistoricalPriceEod(
      canFetchIntraday ? [intradaySymbol] : [],
      eodDays,
      canFetchIntraday
    );

  const realtimeCandles = useMemo(
    () =>
      mapRowsToCandles(
        getRowsForSymbol(realtimeBySymbol, symbolCandidates),
        true
      ),
    [realtimeBySymbol, symbolCandidates]
  );
  const eodRowsForSymbol = useMemo(
    () => getRowsForSymbol(eodBySymbol, symbolCandidates),
    [eodBySymbol, symbolCandidates]
  );
  const eodCandles = useMemo(
    () => mapRowsToCandles(eodRowsForSymbol, false),
    [eodRowsForSymbol]
  );

  useEffect(() => {
    if (realtimeCandles.length > 0) {
      setLastIntradayCandles(realtimeCandles);
    }
  }, [realtimeCandles]);

  useEffect(() => {
    if (eodCandles.length > 0) {
      setLastEodCandles(eodCandles);
    }
  }, [eodCandles]);

  const intradaySession = useMemo(
    () =>
      getMarketSessionForInsights(
        stockData?.country_name_display || stockData?.country_name,
        intradaySymbol
      ),
    [
      stockData?.country_name_display,
      stockData?.country_name,
      intradaySymbol,
    ]
  );
  const latestIntradayDateKey = useMemo(
    () =>
      getLatestDateKeyFromRows(
        getRowsForSymbol(realtimeBySymbol, symbolCandidates)
      ),
    [realtimeBySymbol, symbolCandidates]
  );
  const eodSource = useMemo(
    () => (eodCandles.length > 0 ? eodCandles : lastEodCandles),
    [eodCandles, lastEodCandles]
  );
  const visibleCandleLimit = MAX_VISIBLE_CANDLES_BY_PERIOD[selectedPeriod];
  const { allCandles, chartUsesIntradayTimestamps } = useMemo(() => {
    if (!isIntradayPeriod) {
      return {
        allCandles: eodSource,
        chartUsesIntradayTimestamps: false,
      };
    }

    const intradaySource =
      realtimeCandles.length > 0 ? realtimeCandles : lastIntradayCandles;
    let sessionCandles = intradaySource;

    if (latestIntradayDateKey) {
      sessionCandles = filterCandlesToDateKey(
        intradaySource,
        latestIntradayDateKey
      );
    }

    sessionCandles = filterIntradayCandlesToLatestSession(
      sessionCandles,
      intradaySession
    );

    if (sessionCandles.length > 0) {
      return {
        allCandles: sessionCandles,
        chartUsesIntradayTimestamps: true,
      };
    }

    // Market closed or stale realtime — show recent EOD from historical endpoint
    return {
      allCandles: eodSource.slice(-visibleCandleLimit),
      chartUsesIntradayTimestamps: false,
    };
  }, [
    eodSource,
    intradaySession,
    isIntradayPeriod,
    lastIntradayCandles,
    latestIntradayDateKey,
    realtimeCandles,
    visibleCandleLimit,
  ]);
  const candles = useMemo(
    () => allCandles.slice(-visibleCandleLimit),
    [allCandles, visibleCandleLimit]
  );
  const latestCandle = allCandles[allCandles.length - 1];

  // After-market data — same as StockValues for consistent price display
  const { data: afterMarketData } = useAfterMarketData(stockId, canFetch);
  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  // Raw realtime rows — use symbolCandidates fallback (same as candle pipeline)
  // to avoid key-mismatch when API returns a different symbol variant
  const rawRealtimeRows = useMemo(
    () => {
      const rows = getRowsForSymbol(realtimeBySymbol, symbolCandidates);
      return Array.isArray(rows) ? rows : undefined;
    },
    [realtimeBySymbol, symbolCandidates]
  ) as any[] | undefined;
  const rawEodRows = Array.isArray(eodRowsForSymbol) ? eodRowsForSymbol : undefined;

  // Use identical logic to StockValues: resolve price through live → after-market → fallback
  const {
    currentPrice: calculatedPrice,
    priceChange: calculatedChangeValue,
    percentChange: calculatedChangePct,
    status: calcStatus,
  } = useMemo(
    () => calculateIntradayChange(rawRealtimeRows, rawEodRows),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [realtimeBySymbol, eodBySymbol, intradaySymbol]
  );

  const hasLiveIntraday =
    pollIntraday &&
    calcStatus === 'ok' &&
    hasFreshIntradayPrice(rawRealtimeRows, rawEodRows);

  const resolvedPriceDisplay = useMemo(
    () =>
      resolveStockPriceDisplay({
        price: stockData?.last_price_local_curr,
        yfinanceClosingPrice: stockData?.yfinance_closing_price,
        dayPriceChangePct: stockData?.day_price_change_pct,
        yfinanceChangePct: stockData?.yfinance_close_price_change_pct,
        dayPriceChange: stockData?.day_price_change_local_curr,
        yfinancePriceChange: stockData?.yfinance_close_price_change,
        livePrice: calculatedPrice,
        liveChangePct: calculatedChangePct,
        liveChangeValue: calculatedChangeValue,
        afterMarketPrice: mostRecentAfterMarket?.off_market_price,
        hasLiveIntraday,
      }),
    [
      calculatedChangePct,
      calculatedChangeValue,
      calculatedPrice,
      hasLiveIntraday,
      mostRecentAfterMarket?.off_market_price,
      stockData,
    ]
  );

  // priceChange / percentChange: use resolved live values when available,
  // otherwise fall back to candle-based calculation (non-1D periods)
  const { priceChange, percentChange } = useMemo(() => {
    if (!isIntradayPeriod) {
      return getHistoricalChange(allCandles);
    }
    // For 1D: use the same resolved values as StockValues
    return {
      priceChange: resolvedPriceDisplay.displayChangeValue ?? 0,
      percentChange: resolvedPriceDisplay.displayChangePct ?? 0,
    };
  }, [allCandles, isIntradayPeriod, resolvedPriceDisplay]);

  // Volume: for 1D show total session volume (sum all candles), for other
  // periods latestCandle.volume is already the full day bar volume
  const displayVolume = useMemo(() => {
    if (chartUsesIntradayTimestamps && allCandles.length > 0) {
      return allCandles.reduce((sum, c) => sum + (c.volume ?? 0), 0);
    }
    return latestCandle?.volume ?? null;
  }, [allCandles, chartUsesIntradayTimestamps, latestCandle?.volume]);

  const ma20 = useMemo(() => getAverageClose(allCandles, 20), [allCandles]);
  const ma50 = useMemo(() => getAverageClose(allCandles, 50), [allCandles]);
  const ma200 = useMemo(() => getAverageClose(allCandles, 200), [allCandles]);
  const autoPriceLevels = useMemo(
    () => getAutoSupportResistanceLevels(candles),
    [candles]
  );
  const chartTitle = `${intradaySymbol || ticker || 'Stock'} Technical Chart`;
  const priceSeriesName = intradaySymbol || ticker || 'Price';
  const showChart = candles.length > 0;

  const highchartsOhlcData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, chartUsesIntradayTimestamps),
        candle.open,
        candle.high,
        candle.low,
        candle.close,
      ]),
    [candles, chartUsesIntradayTimestamps]
  );
  const highchartsVolumeData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, chartUsesIntradayTimestamps),
        candle.volume,
      ]),
    [candles, chartUsesIntradayTimestamps]
  );
  const highchartsLineData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, chartUsesIntradayTimestamps),
        candle.close,
      ]),
    [candles, chartUsesIntradayTimestamps]
  );
  const chartXRange = useMemo(() => {
    const timestamps = highchartsLineData.map(([timestamp]) => timestamp);

    return {
      min: Math.min(...timestamps),
      max: Math.max(...timestamps),
    };
  }, [highchartsLineData]);

  const createTrendLine = useCallback(
    (startPoint: DrawingPoint, endPoint: DrawingPoint): DrawingLine => {
      const [startX, startY] = startPoint;
      const [endX, endY] = endPoint;

      if (
        !Number.isFinite(chartXRange.min) ||
        !Number.isFinite(chartXRange.max) ||
        endX === startX
      ) {
        return [startPoint, endPoint];
      }

      const slope = (endY - startY) / (endX - startX);
      const yAtMin = startY + slope * (chartXRange.min - startX);
      const yAtMax = startY + slope * (chartXRange.max - startX);

      return [
        [chartXRange.min, yAtMin],
        [chartXRange.max, yAtMax],
      ];
    },
    [chartXRange.max, chartXRange.min]
  );

  const handleDrawingPoint = useCallback(
    (nextPoint: DrawingPoint, position?: DrawingClickPosition) => {
      if (activeInteractionMode === 'text') {
        if (!position) return;

        setPendingTextAnnotation({
          point: nextPoint,
          position,
        });
        return;
      }

      setPendingDrawingPoint((currentPoint) => {
        if (!currentPoint) {
          return nextPoint;
        }

        const nextLine =
          activeInteractionMode === 'trendLine'
            ? createTrendLine(currentPoint, nextPoint)
            : [currentPoint, nextPoint];

        setDrawingLines((currentLines) => [
          ...currentLines,
          nextLine as DrawingLine,
        ]);

        return null;
      });
    },
    [activeInteractionMode, createTrendLine]
  );

  const handleToggleIndicator = useCallback((indicator: IndicatorName) => {
    setActiveIndicators((currentIndicators) => {
      const nextIndicators = new Set(currentIndicators);

      if (indicator === 'Volume') {
        if (nextIndicators.has('Volume')) {
          nextIndicators.delete('Volume');
        } else {
          nextIndicators.add('Volume');
        }

        return nextIndicators;
      }

      const keepVolume = nextIndicators.has('Volume');
      const nextSelectedIndicators = new Set<IndicatorName>();

      if (keepVolume) {
        nextSelectedIndicators.add('Volume');
      }

      nextSelectedIndicators.add(indicator);

      return nextSelectedIndicators;
    });
  }, []);

  const handleClearDrawings = useCallback(() => {
    setDrawingLines([]);
    setTextAnnotations([]);
    setPendingDrawingPoint(null);
    setSelectedDrawing(null);
  }, []);

  const handleRemoveDrawingLine = useCallback((index: number) => {
    setDrawingLines((currentLines) =>
      currentLines.filter((_, currentIndex) => currentIndex !== index)
    );
    setSelectedDrawing(null);
  }, []);

  const handleRemoveTextAnnotation = useCallback((id: string) => {
    setTextAnnotations((currentAnnotations) =>
      currentAnnotations.filter((annotation) => annotation.id !== id)
    );
    setSelectedDrawing(null);
  }, []);

  const handleSelectDrawing = useCallback((selection: DrawingSelection) => {
    setSelectedDrawing(selection);
  }, []);

  const handleDeleteSelectedDrawing = useCallback(() => {
    if (!selectedDrawing) return;

    if (selectedDrawing.type === 'line') {
      handleRemoveDrawingLine(selectedDrawing.index);
      return;
    }

    handleRemoveTextAnnotation(selectedDrawing.id);
  }, [
    handleRemoveDrawingLine,
    handleRemoveTextAnnotation,
    selectedDrawing,
  ]);

  const handleCancelDrawingSelection = useCallback(() => {
    setSelectedDrawing(null);
  }, []);

  const handleSelectInteractionMode = useCallback(
    (mode: ChartInteractionMode | null) => {
      setPendingDrawingPoint(null);
      setPendingTextAnnotation(null);
      setSelectedDrawing(null);
      setActiveInteractionMode((currentMode) =>
        currentMode === mode ? null : mode
      );
    },
    []
  );

  const handleResetIndicators = useCallback(() => {
    setActiveIndicators(new Set(DEFAULT_ACTIVE_INDICATORS));
  }, []);

  const handleSubmitTextAnnotation = useCallback(
    (text: string) => {
      const trimmedText = text.trim();

      if (!pendingTextAnnotation || !trimmedText) {
        setPendingTextAnnotation(null);
        return;
      }

      setTextAnnotations((currentAnnotations) => [
        ...currentAnnotations,
        {
          id: `${Date.now()}-${currentAnnotations.length}`,
          point: pendingTextAnnotation.point,
          text: trimmedText,
        },
      ]);
      setPendingTextAnnotation(null);
      setActiveInteractionMode(null);
    },
    [pendingTextAnnotation]
  );

  const handleCancelTextAnnotation = useCallback(() => {
    setPendingTextAnnotation(null);
  }, []);

  const highchartsOptions = useMemo(
    () =>
      buildTechnicalChartOptions({
        activeInteractionMode,
        activeIndicators,
        chartDisplayMode,
        chartThemeMode,
        drawingLines,
        highchartsLineData,
        highchartsOhlcData,
        highchartsVolumeData,
        autoPriceLevels,
        isIntradayPeriod: chartUsesIntradayTimestamps,
        latestCandle,
        pendingDrawingPoint,
        priceSeriesName,
        selectedDrawing,
        textAnnotations,
        onDrawingPoint: handleDrawingPoint,
        onSelectDrawing: handleSelectDrawing,
      }),
    [
      activeInteractionMode,
      activeIndicators,
      chartDisplayMode,
      chartThemeMode,
      drawingLines,
      handleDrawingPoint,
      handleSelectDrawing,
      highchartsLineData,
      highchartsOhlcData,
      highchartsVolumeData,
      autoPriceLevels,
      chartUsesIntradayTimestamps,
      latestCandle,
      pendingDrawingPoint,
      priceSeriesName,
      selectedDrawing,
      textAnnotations,
    ]
  );

  const chartContent = (isModal = false) => (
    <TechnicalChartContent
      activeIndicators={activeIndicators}
      chartDisplayMode={chartDisplayMode}
      chartTitle={chartTitle}
      highchartsOptions={highchartsOptions}
      activeInteractionMode={activeInteractionMode}
      chartThemeMode={chartThemeMode}
      isLoading={
        isIntradayPeriod
          ? realtimeLoading ||
            realtimeFetching ||
            eodLoading ||
            eodFetching
          : eodLoading || eodFetching
      }
      isModal={isModal}
      latestCandle={latestCandle}
      displayVolume={displayVolume}
      ma20={ma20}
      ma50={ma50}
      ma200={ma200}
      percentChange={percentChange}
      pendingTextAnnotation={pendingTextAnnotation}
      priceChange={priceChange}
      selectedPeriod={selectedPeriod}
      selectedDrawing={selectedDrawing}
      showChart={showChart}
      onClearDrawings={handleClearDrawings}
      onCloseFullscreen={() => setIsFullscreenOpen(false)}
      onOpenFullscreen={() => setIsFullscreenOpen(true)}
      onResetIndicators={handleResetIndicators}
      onSelectInteractionMode={handleSelectInteractionMode}
      onSubmitTextAnnotation={handleSubmitTextAnnotation}
      onCancelTextAnnotation={handleCancelTextAnnotation}
      onDeleteSelectedDrawing={handleDeleteSelectedDrawing}
      onCancelDrawingSelection={handleCancelDrawingSelection}
      onPeriodChange={onPeriodChange}
      onToggleChartMode={setChartDisplayMode}
      onToggleChartTheme={setChartThemeMode}
      onToggleIndicator={handleToggleIndicator}
    />
  );

  return (
    <>
      {chartContent()}
      <TechnicalChartModal
        open={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
      >
        {chartContent(true)}
      </TechnicalChartModal>
    </>
  );
};

export default TechnicalChart;
