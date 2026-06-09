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
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { calculateIntradayChange } from '../../../../utils';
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
  getCandleTimestamp,
  filterIntradayCandlesToLatestSession,
  getHistoricalChange,
  normalizeCandle,
} from './chartUtils';
import {
  ChartCandle,
  ChartDisplayMode,
  ChartInteractionMode,
  ChartThemeMode,
  DrawingLine,
  DrawingPoint,
  IndicatorName,
  TechnicalChartProps,
  TextAnnotation,
} from './types';

setHighcharts(Highcharts);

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

const TechnicalChart = ({ selectedPeriod }: TechnicalChartProps) => {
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
  const [sessionClock, setSessionClock] = useState(0);
  const [lastIntradayCandles, setLastIntradayCandles] = useState<ChartCandle[]>(
    []
  );
  const [lastEodCandles, setLastEodCandles] = useState<ChartCandle[]>([]);

  const { ticker, stockData } = useStockFromTicker();
  const effectiveTicker =
    ticker || stockData?.canonical_ticker || stockData?.ticker || '';
  const { data: chartMeta } = useStockChartMetadata(
    effectiveTicker,
    !!effectiveTicker
  );
  const stockSymbol = chartMeta?.stock_ticker || effectiveTicker;
  const symbolCandidates = useMemo(
    () =>
      [
        stockSymbol,
        effectiveTicker,
        chartMeta?.stock_ticker,
        ticker,
        stockData?.canonical_ticker,
        stockData?.ticker,
      ].filter((symbol): symbol is string => Boolean(symbol)),
    [
      chartMeta?.stock_ticker,
      effectiveTicker,
      stockData?.canonical_ticker,
      stockData?.ticker,
      stockSymbol,
      ticker,
    ]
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
      stockSymbol ? [stockSymbol] : [],
      !!stockSymbol && isIntradayPeriod,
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
      stockSymbol ? [stockSymbol] : [],
      eodDays,
      !!stockSymbol
    );

  const realtimeCandles = useMemo(
    () =>
      mapRowsToCandles(
        getRowsForSymbol(realtimeBySymbol, symbolCandidates),
        true
      ),
    [realtimeBySymbol, symbolCandidates]
  );
  const eodCandles = useMemo(
    () =>
      mapRowsToCandles(getRowsForSymbol(eodBySymbol, symbolCandidates), false),
    [eodBySymbol, symbolCandidates]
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

  const rawCandles = isIntradayPeriod
    ? realtimeCandles.length > 0
      ? realtimeCandles
      : lastIntradayCandles
    : eodCandles.length > 0
      ? eodCandles
      : lastEodCandles;
  const intradaySession = useMemo(
    () =>
      getMarketSessionForInsights(
        stockData?.country_name_display || stockData?.country_name,
        stockSymbol
      ),
    [
      stockData?.country_name_display,
      stockData?.country_name,
      stockSymbol,
    ]
  );
  const allCandles = useMemo(
    () =>
      isIntradayPeriod
        ? filterIntradayCandlesToLatestSession(rawCandles, intradaySession)
        : rawCandles,
    [intradaySession, isIntradayPeriod, rawCandles]
  );
  const visibleCandleLimit = MAX_VISIBLE_CANDLES_BY_PERIOD[selectedPeriod];
  const candles = useMemo(
    () => allCandles.slice(-visibleCandleLimit),
    [allCandles, visibleCandleLimit]
  );
  const latestCandle = allCandles[allCandles.length - 1];
  const { priceChange, percentChange } = useMemo(() => {
    if (!isIntradayPeriod) {
      return getHistoricalChange(allCandles);
    }

    return calculateIntradayChange(allCandles, eodBySymbol[stockSymbol || '']);
  }, [allCandles, eodBySymbol, isIntradayPeriod, stockSymbol]);

  const ma20 = useMemo(() => getAverageClose(allCandles, 20), [allCandles]);
  const ma50 = useMemo(() => getAverageClose(allCandles, 50), [allCandles]);
  const ma200 = useMemo(() => getAverageClose(allCandles, 200), [allCandles]);
  const chartTitle = `${stockSymbol || effectiveTicker || 'Stock'} Technical Chart`;
  const priceSeriesName = stockSymbol || effectiveTicker || 'Price';
  const showChart = candles.length > 0;

  const highchartsOhlcData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, isIntradayPeriod),
        candle.open,
        candle.high,
        candle.low,
        candle.close,
      ]),
    [candles, isIntradayPeriod]
  );
  const highchartsVolumeData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, isIntradayPeriod),
        candle.volume,
      ]),
    [candles, isIntradayPeriod]
  );
  const highchartsLineData = useMemo(
    () =>
      candles.map((candle) => [
        getCandleTimestamp(candle.date, isIntradayPeriod),
        candle.close,
      ]),
    [candles, isIntradayPeriod]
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

  const handleDrawingPoint = useCallback((nextPoint: DrawingPoint) => {
    if (activeInteractionMode === 'text') {
      const text = window.prompt('Annotation text');

      if (!text?.trim()) return;

      setTextAnnotations((currentAnnotations) => [
        ...currentAnnotations,
        {
          id: `${Date.now()}-${currentAnnotations.length}`,
          point: nextPoint,
          text: text.trim(),
        },
      ]);
      setActiveInteractionMode(null);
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
  }, [activeInteractionMode, createTrendLine]);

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
  }, []);

  const handleRemoveDrawingLine = useCallback((index: number) => {
    setDrawingLines((currentLines) =>
      currentLines.filter((_, currentIndex) => currentIndex !== index)
    );
  }, []);

  const handleRemoveTextAnnotation = useCallback((id: string) => {
    setTextAnnotations((currentAnnotations) =>
      currentAnnotations.filter((annotation) => annotation.id !== id)
    );
  }, []);

  const handleSelectInteractionMode = useCallback(
    (mode: ChartInteractionMode | null) => {
      setPendingDrawingPoint(null);
      setActiveInteractionMode((currentMode) =>
        currentMode === mode ? null : mode
      );
    },
    []
  );

  const handleResetIndicators = useCallback(() => {
    setActiveIndicators(new Set(DEFAULT_ACTIVE_INDICATORS));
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
        isIntradayPeriod,
        latestCandle,
        pendingDrawingPoint,
        priceSeriesName,
        textAnnotations,
        onDrawingPoint: handleDrawingPoint,
        onRemoveDrawingLine: handleRemoveDrawingLine,
        onRemoveTextAnnotation: handleRemoveTextAnnotation,
      }),
    [
      activeInteractionMode,
      activeIndicators,
      chartDisplayMode,
      chartThemeMode,
      drawingLines,
      handleDrawingPoint,
      handleRemoveDrawingLine,
      handleRemoveTextAnnotation,
      highchartsLineData,
      highchartsOhlcData,
      highchartsVolumeData,
      isIntradayPeriod,
      latestCandle,
      pendingDrawingPoint,
      priceSeriesName,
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
          ? realtimeLoading || realtimeFetching
          : eodLoading || eodFetching
      }
      isModal={isModal}
      latestCandle={latestCandle}
      ma20={ma20}
      ma50={ma50}
      ma200={ma200}
      percentChange={percentChange}
      priceChange={priceChange}
      showChart={showChart}
      onClearDrawings={handleClearDrawings}
      onCloseFullscreen={() => setIsFullscreenOpen(false)}
      onOpenFullscreen={() => setIsFullscreenOpen(true)}
      onResetIndicators={handleResetIndicators}
      onSelectInteractionMode={handleSelectInteractionMode}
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
