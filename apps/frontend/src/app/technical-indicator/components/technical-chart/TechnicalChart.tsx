import { useCallback, useEffect, useMemo, useState } from 'react';
import Highcharts from 'highcharts/highstock';
import 'highcharts/indicators/indicators';
import 'highcharts/indicators/bollinger-bands';
import 'highcharts/indicators/macd';
import 'highcharts/indicators/rsi';
import 'highcharts/indicators/vwap';
import 'highcharts/modules/exporting';
import { setHighcharts } from '@highcharts/react/Stock';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import {
  calculateIntradayChange,
  hasFreshIntradayPrice,
  resolveStockPriceDisplay,
} from '../../../../utils';
import { getMarketSessionForInsights } from '../../../portfolio/utils/equityMarketSession';
import { useTechnicalPriceFeed } from '../../hooks/useTechnicalPriceFeed';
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

const filterCandlesToDateKey = (candles: ChartCandle[], dateKey: string) =>
  candles.filter((candle) => candle.date.trim().slice(0, 10) === dateKey);

const TechnicalChart = ({
  selectedPeriod,
  onPeriodChange,
  shouldFetchWhenInView = false,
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
  const [lastIntradayCandles, setLastIntradayCandles] = useState<ChartCandle[]>(
    []
  );
  const [lastEodCandles, setLastEodCandles] = useState<ChartCandle[]>([]);

  const isIntradayPeriod = selectedPeriod === '1d';
  const eodDays = isIntradayPeriod
    ? 14
    : EOD_DAYS_BY_PERIOD[selectedPeriod];

  const {
    stockId,
    stockData,
    chartMeta,
    canFetchPrices,
    pollIntraday,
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
    ref: priceFeedRef,
    inView: priceFeedInView,
  } = useTechnicalPriceFeed({
    eodDays,
    fetchRealtime: isIntradayPeriod,
    shouldFetchWhenInView,
  });

  const afterMarketFetchEnabled =
    canFetchPrices && (!shouldFetchWhenInView || priceFeedInView);

  useEffect(() => {
    setDrawingLines([]);
    setTextAnnotations([]);
    setSelectedDrawing(null);
    setPendingDrawingPoint(null);
    setPendingTextAnnotation(null);
    setActiveInteractionMode(null);
  }, [selectedPeriod]);

  const realtimeCandles = useMemo(
    () => mapRowsToCandles(rawRealtimeRows, true),
    [rawRealtimeRows]
  );
  const eodCandles = useMemo(
    () => mapRowsToCandles(rawEodRows, false),
    [rawEodRows]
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
        displaySymbol
      ),
    [
      stockData?.country_name_display,
      stockData?.country_name,
      displaySymbol,
    ]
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

    // 1D uses 1-min session data only (same as Insights) — no daily EOD fallback
    return {
      allCandles: [],
      chartUsesIntradayTimestamps: true,
    };
  }, [
    eodSource,
    intradaySession,
    isIntradayPeriod,
    lastIntradayCandles,
    latestIntradayDateKey,
    realtimeCandles,
  ]);
  const candles = useMemo(
    () => allCandles.slice(-visibleCandleLimit),
    [allCandles, visibleCandleLimit]
  );
  const latestCandle = allCandles[allCandles.length - 1];

  // After-market data — same as StockValues for consistent price display
  const { data: afterMarketData } = useAfterMarketData(
    stockId,
    afterMarketFetchEnabled
  );
  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;
    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  // Use identical logic to StockValues: resolve price through live → after-market → fallback
  const {
    currentPrice: calculatedPrice,
    priceChange: calculatedChangeValue,
    percentChange: calculatedChangePct,
    status: calcStatus,
  } = useMemo(
    () => calculateIntradayChange(rawRealtimeRows, rawEodRows),
    [rawEodRows, rawRealtimeRows]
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

  // Volume: shared with StockValues via useTechnicalPriceFeed
  const displayVolume = useMemo(() => {
    if (isIntradayPeriod) {
      return sessionVolume ?? latestEodVolume;
    }
    return latestCandle?.volume ?? latestEodVolume ?? null;
  }, [
    isIntradayPeriod,
    latestCandle?.volume,
    latestEodVolume,
    sessionVolume,
  ]);

  const ma20 = useMemo(() => getAverageClose(allCandles, 20), [allCandles]);
  const ma50 = useMemo(() => getAverageClose(allCandles, 50), [allCandles]);
  const ma200 = useMemo(() => getAverageClose(allCandles, 200), [allCandles]);
  const autoPriceLevels = useMemo(
    () => getAutoSupportResistanceLevels(candles),
    [candles]
  );
  const chartTitle = `${displaySymbol} Technical Chart`;
  const priceSeriesName = displaySymbol;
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
      inViewRef={isModal ? undefined : priceFeedRef}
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
