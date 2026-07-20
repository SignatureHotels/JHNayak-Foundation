import { useMemo, useEffect } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { ChartHeader, ChartLegend } from './';
import { useInsightsChartStyles } from './InsightsChart.styles';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import {
  PriceChartPoint,
  transformRealtimeToChart,
  transformHistoricalEodToChart,
} from '../../utils/price-chart-transforms';
import {
  buildNextMinutePricePointTime,
  buildTodayBaselinePoint,
  getLatestRealtimeRecord,
  getTodayEodCloseForDateKey,
  intradayCloseDiffersFromEod,
  mergeLatestRealtimePoint,
  mergeTodayEodClosePoint,
  resolveChartSessionDateKey,
} from '../../utils/chart-price-helpers';
import { StockChartMetadata } from '../../../../api/insights/insights';
import { subDays, startOfDay, format } from 'date-fns';
import {
  downsamplePoints,
  Timeframe,
} from '../../utils/historical-price-transform';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils/formater/formatCurrency';
import { normalizeTickerForInsights } from '../../../../utils/normalizeTickerForInsights';
import {
  getPriceAxisScale,
  getPriceDecimalsForRange,
} from '../../utils/price-formatting';
import {
  insightsTimeframeLookbackDays,
  shouldFetchDbPriceHistory,
} from '../../../../utils/priceHistoryRetention';
import {
  INTRADAY_LIVE_REFETCH_MS,
  buildSessionOpenDate,
} from '../../../portfolio/utils/equityMarketSession';

interface InsightsChartProps {
  stockId: number;
  ticker?: string;
  stockData?: unknown;
  timeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
  activeOverlay: InsightsChartOverlay;
  onActiveOverlayChange: (overlay: InsightsChartOverlay) => void;
}

export type InsightsChartOverlay = 'forex' | 'benchmark' | 'peer' | null;

const CHART_STYLE = { height: 450, width: '100%' };
const CHART_OPTS = { renderer: 'svg' as const, locale: 'en' };

type ChartTooltipParam = {
  axisValue?: number | string;
  dataIndex: number;
  seriesName?: string;
  value?: unknown;
};

const getTooltipParamValue = (param: ChartTooltipParam) =>
  Array.isArray(param.value) ? param.value[1] : param.value;

const InsightsChart = ({
  stockId,
  ticker,
  timeframe,
  onTimeframeChange,
  activeOverlay,
  onActiveOverlayChange,
}: InsightsChartProps) => {
  const styles = useInsightsChartStyles();

  const showForex = activeOverlay === 'forex';
  const showHSI = activeOverlay === 'benchmark';
  const showPeer = activeOverlay === 'peer';

  /* ===================== METADATA ===================== */
  const {
    data: metadata,
    isLoading: metaLoading,
    isError: metaError,
  } = useStockChartMetadata(ticker || '', !!ticker);

  const fallbackStockTicker = useMemo(
    () => normalizeTickerForInsights(ticker),
    [ticker]
  );

  // Use metadata when available; otherwise keep a lightweight fallback so price line can render.
  const effectiveMeta = useMemo<StockChartMetadata | null>(() => {
    if (metadata) return metadata;
    if (!fallbackStockTicker) return null;
    return {
      stock_ticker: fallbackStockTicker,
      peer_ticker: '',
      benchmark_ticker: '',
      forex_pairs: [],
      local_currency: 'USD',
      target_currency: 'USD',
    };
  }, [metadata, fallbackStockTicker]);

  const isToday = timeframe === 'today';
  const isHistorical = timeframe !== 'today';

  const mainSymbolList = useMemo(() => {
    return [effectiveMeta?.stock_ticker || fallbackStockTicker].filter(Boolean);
  }, [effectiveMeta?.stock_ticker, fallbackStockTicker]);

  const overlaySymbols = useMemo(() => {
    if (!metadata) return [];
    return [
      metadata.peer_ticker,
      metadata.benchmark_ticker,
      metadata.forex_pairs?.[0],
    ].filter((s): s is string => !!s);
  }, [metadata]);

  /* ===================== REALTIME ===================== */
  const {
    displayPrice: resolvedDisplayPrice,
    hasLiveIntraday: hasResolvedLiveIntraday,
    pollIntraday,
    sessionClose,
    sessionOpen,
    tradingDateKey,
  } = useResolvedStockPriceDisplay(stockId, ticker);

  // Fetch 1-min bars for 1D chart even when closed; poll only while session is open.
  const { data: mainRealtimeBySymbol = {}, isLoading: mainRealtimeLoading } =
    useRealtimePrices(mainSymbolList, mainSymbolList.length > 0 && !!ticker, {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    });

  const {
    data: overlayRealtimeBySymbol = {},
    isLoading: overlayRealtimeLoading,
    isError: overlayRealtimeError,
  } = useRealtimePrices(
    overlaySymbols,
    overlaySymbols.length > 0 && (isToday ? !!ticker : pollIntraday),
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    }
  );

  const realtimeBySymbol = useMemo(() => {
    return {
      ...mainRealtimeBySymbol,
      ...overlayRealtimeBySymbol,
    };
  }, [mainRealtimeBySymbol, overlayRealtimeBySymbol]);

  const realtimeLoading =
    mainRealtimeLoading ||
    (overlaySymbols.length > 0 &&
      (isToday || pollIntraday) &&
      overlayRealtimeLoading);
  const realtimeError = overlayRealtimeError;

  const { data: afterMarketData } = useAfterMarketData(stockId, isToday);

  /* ===================== HISTORICAL ===================== */
  const daysToFetch = useMemo(() => {
    if (timeframe === 'today') return 14;
    const map: Record<Exclude<Timeframe, 'today'>, number> = {
      '1w': 10, // ~1 week + buffer
      '1m': 35, // ~1 month + buffer
      '2m': 68, // ~2 months + buffer
      '6m': 185, // ~6 months + buffer
      '1y': 370, // ~1 year + buffer
      '5y': 1850, // ~5 years + buffer
      '10y': 3700, // ~10 years + buffer
    };
    return map[timeframe];
  }, [timeframe]);

  const startDate = useMemo(() => {
    if (timeframe === 'today') return subDays(startOfDay(new Date()), 14);
    const base = startOfDay(new Date());
    // Use the exact days we decided to fetch (minus buffer logic if strict)
    // or just reuse similar logic for the start date calculation
    // Ideally startDate is just strictly based on the timeframe
    const map: Record<Exclude<Timeframe, 'today'>, number> = {
      '1w': 7,
      '1m': 30,
      '2m': 60,
      '6m': 180,
      '1y': 365,
      '5y': 1825,
      '10y': 3650,
    };
    return subDays(base, map[timeframe]);
  }, [timeframe]);

  const startDateIso = useMemo(() => startDate?.toISOString(), [startDate]);

  // Historical data fetch logic - split to load main stock immediately without waiting for metadata
  const {
    data: mainHistoricalData = {},
    isLoading: mainHistoricalLoading,
    isError: mainHistoricalError,
  } = useHistoricalPriceEod(
    mainSymbolList,
    daysToFetch,
    mainSymbolList.length > 0
  );

  const {
    data: overlayHistoricalData = {},
    isLoading: overlayHistoricalLoading,
    isError: overlayHistoricalError,
  } = useHistoricalPriceEod(
    overlaySymbols,
    daysToFetch,
    overlaySymbols.length > 0
  );

  const historicalData = useMemo(() => {
    return {
      ...mainHistoricalData,
      ...overlayHistoricalData,
    };
  }, [mainHistoricalData, overlayHistoricalData]);

  const chartSessionDateKey = useMemo(
    () =>
      resolveChartSessionDateKey({
        realtimeBySymbol,
        eodBySymbol: mainHistoricalData,
        symbol: effectiveMeta?.stock_ticker,
        tradingDateKey,
      }),
    [
      realtimeBySymbol,
      mainHistoricalData,
      effectiveMeta?.stock_ticker,
      tradingDateKey,
    ]
  );

  const latestStockRealtimeTime = useMemo(() => {
    const stockRecords = effectiveMeta?.stock_ticker
      ? realtimeBySymbol?.[effectiveMeta.stock_ticker]
      : undefined;

    if (!Array.isArray(stockRecords) || !chartSessionDateKey) {
      return undefined;
    }

    return stockRecords
      .filter((record) =>
        String(record.date || '').startsWith(chartSessionDateKey)
      )
      .map((record) => new Date(String(record.date).replace(' ', 'T')))
      .filter((date) => !Number.isNaN(date.getTime()))
      .sort((a, b) => a.getTime() - b.getTime())
      .pop();
  }, [realtimeBySymbol, effectiveMeta?.stock_ticker, chartSessionDateKey]);

  const historicalLoading = mainHistoricalLoading || overlayHistoricalLoading;
  const historicalError = mainHistoricalError || overlayHistoricalError;

  const fetchDbPriceHistory = shouldFetchDbPriceHistory(
    insightsTimeframeLookbackDays(timeframe)
  );

  // DB history only retained ~90 days; longer ranges use FMP EOD only.
  const { data: priceHistory = [], isLoading: priceHistoryLoading } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: startDateIso },
      !!stockId && fetchDbPriceHistory
    );

  // Fetch RSI Data
  const { data: rsiData } = useTechnicalIndicatorRSI(
    effectiveMeta?.stock_ticker || ticker || '',
    '1min',
    14,
    !!ticker && !!effectiveMeta?.stock_ticker
  );

  const latestRSI = useMemo(() => {
    if (!rsiData || rsiData.length === 0) return undefined;
    return rsiData[0].rsi;
  }, [rsiData]);

  const todayBaselinePoint = useMemo<PriceChartPoint | undefined>(() => {
    if (!effectiveMeta) return undefined;
    const startOfToday = startOfDay(new Date());
    const dateKey =
      chartSessionDateKey ||
      tradingDateKey ||
      format(startOfToday, 'yyyy-MM-dd');
    const marketOpen = buildSessionOpenDate(dateKey, sessionOpen);

    const normalizedDbRows = (priceHistory ?? [])
      .map((row) => {
        const rawDate = row.price_date || row.captured_at;
        const rawPrice = row.price_local_curr ?? row.closing_price_local_curr;
        if (!rawDate || rawPrice == null) return null;
        const date = new Date(rawDate);
        if (Number.isNaN(date.getTime())) return null;
        const price =
          typeof rawPrice === 'number'
            ? rawPrice
            : parseFloat(String(rawPrice));
        if (!Number.isFinite(price) || date >= startOfToday) return null;
        return { time: date, price };
      })
      .filter((item): item is { time: Date; price: number } => !!item)
      .sort((a, b) => b.time.getTime() - a.time.getTime());

    const latestDbClose = normalizedDbRows[0]?.price;
    if (latestDbClose !== undefined) {
      return buildTodayBaselinePoint('stock', latestDbClose, {
        time: marketOpen,
      });
    }

    const eodSeries = effectiveMeta.stock_ticker
      ? historicalData[effectiveMeta.stock_ticker] ?? []
      : [];
    const latestEodClose = [...eodSeries]
      .map((row) => {
        if (!row.date || row.close == null) return null;
        const date = new Date(`${row.date}T00:00:00Z`);
        if (Number.isNaN(date.getTime()) || date >= startOfToday) return null;
        const close =
          typeof row.close === 'number'
            ? row.close
            : typeof row.close === 'string'
            ? parseFloat(row.close)
            : NaN;
        if (!Number.isFinite(close)) return null;
        return { time: date, price: close };
      })
      .filter((item): item is { time: Date; price: number } => !!item)
      .sort((a, b) => b.time.getTime() - a.time.getTime())[0]?.price;

    if (latestEodClose !== undefined) {
      return buildTodayBaselinePoint('stock', latestEodClose, {
        time: marketOpen,
      });
    }

    return undefined;
  }, [
    effectiveMeta,
    priceHistory,
    historicalData,
    chartSessionDateKey,
    tradingDateKey,
    sessionOpen,
  ]);

  const getTodayClosePoint = (
    realtimePoints: PriceChartPoint[]
  ): PriceChartPoint | undefined => {
    if (!effectiveMeta) return undefined;
    const startOfToday = startOfDay(new Date());
    const todayKey = format(startOfToday, 'yyyy-MM-dd');

    const eodSeries = effectiveMeta.stock_ticker
      ? historicalData[effectiveMeta.stock_ticker] ?? []
      : [];

    const todayEod = eodSeries.find(
      (row) => row.date === todayKey && row.close != null
    );

    if (!todayEod) return undefined;

    const todayClose =
      typeof todayEod.close === 'number'
        ? todayEod.close
        : typeof todayEod.close === 'string'
        ? parseFloat(todayEod.close)
        : NaN;

    if (!Number.isFinite(todayClose)) return undefined;

    const latestIntradayTime = realtimePoints
      .filter((point) => typeof point.stock === 'number')
      .sort((a, b) => a.time.getTime() - b.time.getTime())
      .pop()?.time;
    const closeTime = buildNextMinutePricePointTime(
      latestIntradayTime,
      startOfToday
    );

    return buildTodayBaselinePoint('stock', todayClose, {
      time: closeTime,
    });
  };

  /* ===================== DATA PROCESSING ===================== */
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!effectiveMeta) return [];

    let allPoints =
      timeframe === 'today'
        ? realtimeBySymbol
          ? (() => {
              if (!chartSessionDateKey) {
                return [];
              }

              const filteredRawData: typeof realtimeBySymbol = {};

              Object.entries(realtimeBySymbol).forEach(([ticker, records]) => {
                if (Array.isArray(records)) {
                  filteredRawData[ticker] = records.filter((r) =>
                    String(r.date || '').startsWith(chartSessionDateKey)
                  );
                }
              });

              const realtimePoints = transformRealtimeToChart(
                filteredRawData,
                effectiveMeta,
                0
              );

              const basePoints = todayBaselinePoint
                ? [todayBaselinePoint, ...realtimePoints]
                : realtimePoints;

              const eodSeries = effectiveMeta.stock_ticker
                ? historicalData[effectiveMeta.stock_ticker] ?? []
                : [];
              const todayEodClose = getTodayEodCloseForDateKey(
                eodSeries,
                chartSessionDateKey
              );
              const latestIntradayRecord = effectiveMeta.stock_ticker
                ? getLatestRealtimeRecord(
                    realtimeBySymbol,
                    effectiveMeta.stock_ticker
                  )
                : undefined;

              if (
                !pollIntraday &&
                todayEodClose !== undefined &&
                intradayCloseDiffersFromEod(
                  latestIntradayRecord?.close,
                  todayEodClose
                )
              ) {
                return mergeTodayEodClosePoint(
                  basePoints,
                  todayEodClose,
                  chartSessionDateKey,
                  sessionClose
                );
              }

              const todayClosePoint = hasResolvedLiveIntraday
                ? undefined
                : getTodayClosePoint(realtimePoints);

              if (todayClosePoint) {
                const lastPoint = basePoints[basePoints.length - 1];
                if (
                  !lastPoint ||
                  todayClosePoint.time.getTime() > lastPoint.time.getTime()
                ) {
                  return [...basePoints, todayClosePoint];
                }
              }

              return basePoints;
            })()
          : []
        : (() => {
            console.log('[DataFlow] Historical path - Data availability:', {
              hasHistoricalData:
                !!historicalData && Object.keys(historicalData).length > 0,
              hasPriceHistory: !!priceHistory && priceHistory.length > 0,
              hasAfterMarket: !!afterMarketData && afterMarketData.length > 0,
              timeframe,
            });
            // Merge logic: Use priceHistory for Stock, use historicalData for others
            const basePoints = transformHistoricalEodToChart(
              historicalData,
              effectiveMeta,
              startDate
            );

            const mergeRealtimeTail = (points: PriceChartPoint[]) => {
              if (!hasResolvedLiveIntraday) return points;

              const latestRecord = effectiveMeta.stock_ticker
                ? getLatestRealtimeRecord(
                    realtimeBySymbol,
                    effectiveMeta.stock_ticker
                  )
                : undefined;

              return latestRecord
                ? mergeLatestRealtimePoint(
                    points,
                    latestRecord,
                    'stock',
                    'volume'
                  )
                : points;
            };

            if (!priceHistory || priceHistory.length === 0) {
              return mergeRealtimeTail(basePoints);
            }

            // During SPA ticker transitions, EOD can be momentarily empty while DB history is ready.
            // Bootstrap stock points directly from DB history to avoid transient "No data available".
            if (basePoints.length === 0) {
              const dbPoints = priceHistory
                .map((ph) => {
                  const dateRaw = ph.price_date || ph.captured_at;
                  const valRaw = ph.price_local_curr;
                  if (!dateRaw || valRaw == null) return null;
                  const dt = new Date(dateRaw);
                  const val =
                    typeof valRaw === 'number'
                      ? valRaw
                      : parseFloat(String(valRaw));
                  if (Number.isNaN(dt.getTime()) || Number.isNaN(val))
                    return null;
                  if (startDate && dt < startDate) return null;
                  return {
                    time: dt,
                    stock: val,
                    volume:
                      typeof ph.volume === 'number'
                        ? ph.volume
                        : Number(ph.volume) || 0,
                  } as PriceChartPoint;
                })
                .filter((p): p is PriceChartPoint => p !== null)
                .sort((a, b) => a.time.getTime() - b.time.getTime());

              return mergeRealtimeTail(dbPoints);
            }

            // Override stock values in basePoints
            const overriddenPoints = basePoints.map((p) => {
              // optimization: find value with same YYYY-MM-DD
              const pDateStr = p.time.toISOString().split('T')[0];
              const match = priceHistory.find((ph) => {
                const phDate = ph.price_date || ph.captured_at;
                return phDate && phDate.startsWith(pDateStr);
              });

              if (match && match.price_local_curr != null) {
                const val =
                  typeof match.price_local_curr === 'number'
                    ? match.price_local_curr
                    : parseFloat(String(match.price_local_curr));
                return { ...p, stock: val };
              }
              return p;
            });

            return mergeRealtimeTail(overriddenPoints);
          })();

    const resolvedPrice =
      typeof resolvedDisplayPrice === 'number'
        ? resolvedDisplayPrice
        : Number(resolvedDisplayPrice);
    const shouldApplyResolvedTail =
      hasResolvedLiveIntraday &&
      Number.isFinite(resolvedPrice) &&
      resolvedPrice > 0 &&
      allPoints.length > 0;

    if (
      shouldApplyResolvedTail &&
      Number.isFinite(resolvedPrice) &&
      resolvedPrice > 0 &&
      allPoints.length > 0
    ) {
      const lastIndex = allPoints.length - 1;
      allPoints = allPoints.map((point, index) =>
        index === lastIndex ? { ...point, stock: resolvedPrice } : point
      );
    }

    // Historical ranges use EOD/DB as the spine, with the card-resolved latest price at the right edge.

    // Filter "today" data to only show today's data (remove stale previous day data)
    if (timeframe === 'today') {
      if (!chartSessionDateKey) return [];
      const sessionStart = new Date(`${chartSessionDateKey}T00:00:00`);
      const sessionEnd = new Date(sessionStart);
      sessionEnd.setDate(sessionEnd.getDate() + 1);
      const todayPoints = allPoints.filter((p) => {
        if (p.time < sessionStart || p.time >= sessionEnd) return false;
        if (p.isEodClose) return !pollIntraday;
        if (!latestStockRealtimeTime) return true;
        return p.time <= latestStockRealtimeTime;
      });
      // Sort
      return todayPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
    }

    const sorted = [...allPoints].sort(
      (a, b) => a.time.getTime() - b.time.getTime()
    );

    return downsamplePoints(sorted, timeframe);
  }, [
    timeframe,
    effectiveMeta,
    realtimeBySymbol,
    chartSessionDateKey,
    latestStockRealtimeTime,
    historicalData,
    startDate,
    afterMarketData,
    showPeer,
    showHSI,
    showForex,
    priceHistory,
    resolvedDisplayPrice,
    hasResolvedLiveIntraday,
    pollIntraday,
    sessionClose,
    todayBaselinePoint,
  ]);

  useEffect(() => {
    // If not declared, default to empty
    // realtimeLoading replaces priceLoading from prev code
    if (timeframe === 'today' && !realtimeLoading && chartPoints.length === 0) {
      onTimeframeChange('1w');
    }
  }, [timeframe, realtimeLoading, chartPoints.length, onTimeframeChange]);

  /* ===================== AXES ===================== */
  const timeRange = useMemo(() => {
    if (chartPoints.length === 0) return null;
    const stockTimedPoints =
      timeframe === 'today'
        ? chartPoints.filter((p) => typeof p.stock === 'number')
        : chartPoints;
    const times = stockTimedPoints.map((p) => p.time.getTime());
    if (times.length === 0) return null;
    let min = Math.min(...times);
    const max = Math.max(...times);

    if (timeframe === 'today' && chartSessionDateKey) {
      const marketOpen = buildSessionOpenDate(chartSessionDateKey, sessionOpen);
      min = marketOpen.getTime();
    }

    return {
      min,
      max,
    };
  }, [chartPoints, timeframe, chartSessionDateKey, sessionOpen]);

  const stockPriceValues = chartPoints
    .map((point) => point.stock)
    .filter((value): value is number => typeof value === 'number');
  const priceDecimals = getPriceDecimalsForRange(
    stockPriceValues.length ? Math.min(...stockPriceValues) : undefined,
    stockPriceValues.length ? Math.max(...stockPriceValues) : undefined
  );
  const priceAxisScale = getPriceAxisScale(
    stockPriceValues.length ? Math.min(...stockPriceValues) : undefined,
    stockPriceValues.length ? Math.max(...stockPriceValues) : undefined
  );

  const rightAxisRange = useMemo(() => {
    if (!activeOverlay) return null;
    const values = chartPoints
      .map((p) => p[activeOverlay as keyof PriceChartPoint])
      .filter((v): v is number => typeof v === 'number');

    if (!values.length) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = (max - min || 1) * 0.01;
    return { min: min - pad, max: max + pad };
  }, [activeOverlay, chartPoints]);

  const volumeRange = useMemo(() => {
    const values = chartPoints
      .map((p) => p.volume)
      .filter((v): v is number => typeof v === 'number' && v > 0);
    if (!values.length) return null;
    const scaledValues = values.map((v) => v / 1000000);
    const min = 0;
    // Scale max up significantly so bars only take up bottom portion of chart
    const max = Math.max(...scaledValues) * 6;
    return { min, max };
  }, [chartPoints]);

  /* ===================== SERIES ===================== */
  const series: EChartsOption['series'] = [
    {
      name: effectiveMeta?.stock_ticker ?? 'Price',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [
            i,
            typeof p.stock === 'number' ? p.stock : null,
          ])
        : chartPoints
            .filter((p) => typeof p.stock === 'number')
            .map((p) => [p.time.getTime(), p.stock]),
      yAxisIndex: 0,
      symbol: 'none',
      smooth: 0.35,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      lineStyle: {
        width: 2,
        color: COMPONENT_COLORS.PRICE_WHITE,
      },
      itemStyle: {
        color: COMPONENT_COLORS.PRICE_WHITE,
      },
      connectNulls: true, // Connect lines over gaps if desired
    },
  ];

  if (showForex) {
    series.push({
      name: 'FX (' + (effectiveMeta?.forex_pairs?.[0] || '') + ')',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [
            i,
            typeof p.forex === 'number' ? p.forex : null,
          ])
        : chartPoints
            .filter((p) => typeof p.forex === 'number')
            .map((p) => [p.time.getTime(), p.forex]),
      yAxisIndex: 1,
      symbol: 'none',
      smooth: true,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      lineStyle: {
        width: 2,
        color: ChartConfig.RSI_CHART.FOREX_COLOR,
      },
      itemStyle: { color: ChartConfig.RSI_CHART.FOREX_COLOR },
      connectNulls: true,
    });
  }

  if (showHSI) {
    series.push({
      name: 'Benchmark (' + (effectiveMeta?.benchmark_ticker || '') + ')',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [
            i,
            typeof p.benchmark === 'number' ? p.benchmark : null,
          ])
        : chartPoints
            .filter((p) => typeof p.benchmark === 'number')
            .map((p) => [p.time.getTime(), p.benchmark]),
      yAxisIndex: 1,
      symbol: 'none',
      smooth: true,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      lineStyle: {
        width: 2,
        color: ChartConfig.RSI_CHART.HSI_COLOR,
      },
      itemStyle: { color: ChartConfig.RSI_CHART.HSI_COLOR },
      connectNulls: true,
    });
  }

  if (showPeer) {
    series.push({
      name: 'Peer (' + (effectiveMeta?.peer_ticker || '') + ')',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [
            i,
            typeof p.peer === 'number' ? p.peer : null,
          ])
        : chartPoints
            .filter((p) => typeof p.peer === 'number')
            .map((p) => [p.time.getTime(), p.peer]),
      yAxisIndex: 1,
      symbol: 'none',
      smooth: true,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      lineStyle: {
        width: 2,
        color: ChartConfig.RSI_CHART.PEER_COLOR,
      },
      itemStyle: { color: ChartConfig.RSI_CHART.PEER_COLOR },
      connectNulls: true,
    });
  }

  if (volumeRange) {
    // Regular Market Volume (bottom of stack)
    series.push({
      name: 'Regular Volume',
      type: 'bar',
      stack: 'volume', // Stacking key
      data: isHistorical
        ? chartPoints.map((p, i) => [i, (p.volume || 0) / 1000000])
        : chartPoints.map((p) => [p.time.getTime(), (p.volume || 0) / 1000000]),
      yAxisIndex: 2,
      itemStyle: {
        color: alpha(themeColors.white, 0.6), // Blue for regular volume
      },
      barWidth: isHistorical ? '60%' : '20%',
    });

    // After-Market Volume (top of stack)
    series.push({
      name: 'After-Market Volume',
      type: 'bar',
      stack: 'volume', // Same stacking key
      data: isHistorical
        ? chartPoints.map((p, i) => [i, (p.afterMarketVolume || 0) / 1000000])
        : chartPoints.map((p) => [
            p.time.getTime(),
            (p.afterMarketVolume || 0) / 1000000,
          ]),
      yAxisIndex: 2,
      itemStyle: {
        color: 'rgba(255, 165, 0, 0.6)', // Orange for after-market volume
      },
      barWidth: isHistorical ? '60%' : '20%',
    });
  }

  /* ===================== OPTIONS ===================== */
  const isYearly = timeframe === '5y' || timeframe === '10y';
  const categories = isHistorical
    ? chartPoints.map((p) => format(p.time, isYearly ? 'yyyy' : 'MMM dd'))
    : [];

  const chartOptions: EChartsOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      animation: true as const,
      animationDuration: 1000,
      animationEasing: 'cubicOut' as const,
      grid: { left: '5%', right: '5%', top: '8%', bottom: '5%' },
      xAxis: isHistorical
        ? {
            type: 'category' as const,
            data: categories,
            axisLabel: {
              color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
              padding: [10, 0, 0, 0],
            },
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
          }
        : {
            type: 'time' as const,
            boundaryGap: ['0%', '0%'] as [string, string],
            min: timeRange?.min,
            max: timeRange?.max,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
              color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
              formatter: (value: number) => {
                const date = new Date(value);
                return format(date, 'HH:mm');
              },
              padding: [10, 0, 0, 0],
            },
            splitLine: {
              show: false,
              lineStyle: {
                color: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
                type: 'dashed' as const,
              },
            },
          },
      yAxis: [
        {
          type: 'value' as const,
          min: priceAxisScale.min,
          max: priceAxisScale.max,
          interval: priceAxisScale.interval,
          axisLabel: {
            color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
            formatter: (val: number) =>
              formatCurrency(val, priceDecimals, effectiveMeta?.local_currency),
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: alpha(themeColors.white, 0.1),
              type: 'dotted' as const,
            },
          },
        },
        // Secondary Axis (Index 1) - used by Overlays
        {
          type: 'value' as const,
          min: rightAxisRange?.min ?? 0,
          max: rightAxisRange?.max ?? 100,
          show: !!activeOverlay, // Hide if no overlay
          axisLabel: {
            color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
            formatter: (val: number) => {
              // Smart formatter for small numbers (Forex)
              if (Math.abs(val) < 1 && val !== 0) {
                return val.toPrecision(4);
              }
              return val.toFixed(2);
            },
          },
          splitLine: {
            show: false,
          },
        },
        // Tertiary Axis (Index 2) - used by Volume if Overlay is active
        {
          type: 'value' as const,
          min: volumeRange?.min ?? 0,
          max: volumeRange?.max ?? 100,
          show: false,
          splitLine: {
            show: false,
          },
        },
      ],
      tooltip: {
        trigger: 'axis',
        backgroundColor: themeColors.black,
        borderColor: alpha(themeColors.white, 0.1),
        borderWidth: 1,
        textStyle: {
          color: themeColors.white,
        },
        axisPointer: {
          type: 'line',
          lineStyle: {
            type: 'solid',
            color: alpha(themeColors.white, 0.4),
            width: 1,
          },
        },
        formatter: isHistorical
          ? (params: unknown) => {
              if (!Array.isArray(params)) return '';
              const tooltipParams = params as ChartTooltipParam[];
              const index = tooltipParams[0].dataIndex;
              const dateLabel = categories[index];
              const dataPoint = chartPoints[index];
              const isAM = dataPoint?.isAfterMarket;
              let html = `<strong>${dateLabel}${
                isAM
                  ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
                  : ''
              }</strong><br/>`;
              tooltipParams.forEach((p) => {
                const val = getTooltipParamValue(p);
                if (val == null) return;
                if (
                  p.seriesName === 'Regular Volume' ||
                  p.seriesName === 'After-Market Volume'
                ) {
                  // Skip rendering individual volume series - we'll show total below
                  return;
                } else if (p.seriesName === effectiveMeta?.stock_ticker) {
                  html += `${p.seriesName}: ${formatCurrency(
                    Number(val),
                    priceDecimals,
                    effectiveMeta?.local_currency
                  )}<br/>`;
                } else {
                  html += `${p.seriesName}: ${Number(val).toFixed(2)}<br/>`;
                }
              });

              // Show volume breakdown with total
              const regularVol = dataPoint.volume || 0;
              const afterMarketVol = dataPoint.afterMarketVolume || 0;
              const totalVol = regularVol + afterMarketVol;

              if (totalVol > 0) {
                // Format volume
                const formatVol = (vol: number) => {
                  if (vol >= 1000000) return `${(vol / 1000000).toFixed(2)}M`;
                  if (vol >= 1000) return `${(vol / 1000).toFixed(2)}K`;
                  return vol.toFixed(0);
                };

                if (afterMarketVol > 0) {
                  html += `<strong>Volume:</strong><br/>`;
                  html += `&nbsp;&nbsp;Regular: ${formatVol(regularVol)}<br/>`;
                  html += `&nbsp;&nbsp;<span style="color: #FFA500;">After-Market</span>: ${formatVol(
                    afterMarketVol
                  )}<br/>`;
                  html += `&nbsp;&nbsp;Total: ${formatVol(totalVol)}<br/>`;
                } else {
                  html += `Volume: ${formatVol(regularVol)}<br/>`;
                }
              }
              return html;
            }
          : (params: unknown) => {
              if (!params || !Array.isArray(params) || !params.length)
                return '';
              const tooltipParams = params as ChartTooltipParam[];
              const date = new Date(tooltipParams[0].axisValue ?? '');
              const dateLabel = format(date, 'MMM dd, HH:mm');
              // Find the corresponding data point to check if it's after-market
              const dataPoint = chartPoints.find(
                (p) => p.time.getTime() === date.getTime()
              );
              const isAM = dataPoint?.isAfterMarket;
              let html = `<strong>${dateLabel}${
                isAM
                  ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
                  : ''
              }</strong><br/>`;
              tooltipParams.forEach((p) => {
                const val = getTooltipParamValue(p);
                if (val == null) return;
                if (
                  p.seriesName === 'Regular Volume' ||
                  p.seriesName === 'After-Market Volume'
                ) {
                  // Skip rendering individual volume series - we'll show total below
                  return;
                } else if (p.seriesName === effectiveMeta?.stock_ticker) {
                  html += `${p.seriesName}: ${formatCurrency(
                    Number(val),
                    priceDecimals,
                    effectiveMeta?.local_currency
                  )}<br/>`;
                } else {
                  // Smart formatter for tooltip
                  const numericValue = Number(val);
                  let displayVal = numericValue.toFixed(2);
                  if (Math.abs(numericValue) < 1 && numericValue !== 0) {
                    displayVal = numericValue.toPrecision(5);
                  }
                  html += `${p.seriesName}: ${displayVal}<br/>`;
                }
              });

              // Show volume breakdown with total (for intraday)
              const dataIndex = tooltipParams.findIndex(
                (p) => p.seriesName === effectiveMeta?.stock_ticker
              );
              if (dataIndex >= 0 && dataIndex < chartPoints.length) {
                const dataPoint = chartPoints[dataIndex];
                const regularVol = dataPoint.volume || 0;
                const afterMarketVol = dataPoint.afterMarketVolume || 0;
                const totalVol = regularVol + afterMarketVol;

                if (totalVol > 0) {
                  // Format volume
                  const formatVol = (vol: number) => {
                    if (vol >= 1000000) return `${(vol / 1000000).toFixed(2)}M`;
                    if (vol >= 1000) return `${(vol / 1000).toFixed(2)}K`;
                    return vol.toFixed(0);
                  };

                  if (afterMarketVol > 0) {
                    html += `<strong>Volume:</strong><br/>`;
                    html += `&nbsp;&nbsp;Regular: ${formatVol(
                      regularVol
                    )}<br/>`;
                    html += `&nbsp;&nbsp;<span style="color: #FFA500;">After-Market</span>: ${formatVol(
                      afterMarketVol
                    )}<br/>`;
                    html += `&nbsp;&nbsp;Total: ${formatVol(totalVol)}<br/>`;
                  } else {
                    html += `Volume: ${formatVol(regularVol)}<br/>`;
                  }
                }
              }
              return html;
            },
      },
      series,
    }),
    [
      isToday,
      isHistorical,
      chartPoints,
      series,
      priceDecimals,
      priceAxisScale,
      rightAxisRange,
      activeOverlay,
      volumeRange,
      categories,
    ]
  );

  /* ===================== LOADING STATE ===================== */
  const isLoading =
    metaLoading ||
    (isToday ? realtimeLoading : historicalLoading || priceHistoryLoading);
  const hasError = metaError || (isToday ? realtimeError : historicalError);

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <ChartHeader
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
        onForexChange={(checked) => {
          if (checked) {
            onActiveOverlayChange('forex');
            return;
          }

          if (showForex) {
            onActiveOverlayChange(null);
          }
        }}
        onHSIChange={(checked) => {
          if (checked) {
            onActiveOverlayChange('benchmark');
            return;
          }

          if (showHSI) {
            onActiveOverlayChange(null);
          }
        }}
        onPeerChange={(checked) => {
          if (checked) {
            onActiveOverlayChange('peer');
            return;
          }

          if (showPeer) {
            onActiveOverlayChange(null);
          }
        }}
        timeframe={timeframe}
        onTimeframeChange={onTimeframeChange}
        isTodayAvailable={
          realtimeLoading ||
          Boolean(chartSessionDateKey) ||
          Boolean(tradingDateKey)
        }
        rsiValue={latestRSI}
      />
      <Box sx={styles.chartContainer}>
        {isLoading && (
          <Box
            sx={{
              color: 'text.secondary',
              textAlign: 'center',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography>Loading chart...</Typography>
          </Box>
        )}
        {!isLoading && hasError && (
          <Box
            sx={{
              color: 'error.main',
              textAlign: 'center',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Unable to load chart data
          </Box>
        )}
        {!isLoading && !hasError && chartPoints.length === 0 && (
          <Box
            sx={{
              color: 'text.secondary',
              textAlign: 'center',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            No data available
          </Box>
        )}
        {!isLoading && !hasError && chartPoints.length > 0 && (
          <ReactECharts
            option={chartOptions}
            style={CHART_STYLE}
            opts={CHART_OPTS}
            notMerge={true}
            lazyUpdate={true}
          />
        )}
      </Box>
      <ChartLegend
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
      />
    </CardLayout>
  );
};

export default InsightsChart;
