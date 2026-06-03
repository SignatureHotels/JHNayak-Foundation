import { useMemo, useState, useEffect } from 'react';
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
import {
  PriceChartPoint,
  transformRealtimeToChart,
  transformHistoricalEodToChart,
} from '../../utils/price-chart-transforms';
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

interface InsightsChartProps {
  stockId: number;
  ticker?: string;
  timeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

const CHART_STYLE = { height: 450, width: '100%' };
const CHART_OPTS = { renderer: 'svg' as const, locale: 'en' };

const InsightsChart = ({
  stockId,
  ticker,
  timeframe,
  onTimeframeChange,
}: InsightsChartProps) => {
  const styles = useInsightsChartStyles();

  const [showForex, setShowForex] = useState(false);
  const [showHSI, setShowHSI] = useState(false);
  const [showPeer, setShowPeer] = useState(false);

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

  const symbols = useMemo(() => {
    if (!effectiveMeta) return [];
    return Array.from(
      new Set(
        [
          effectiveMeta.stock_ticker,
          effectiveMeta.peer_ticker,
          effectiveMeta.benchmark_ticker,
          effectiveMeta.forex_pairs?.[0],
        ].filter((s): s is string => !!s)
      )
    );
  }, [effectiveMeta]);

  const isToday = timeframe === 'today';
  const isHistorical = timeframe !== 'today';

  /* ===================== REALTIME ===================== */
  const {
    data: realtimeBySymbol,
    isLoading: realtimeLoading,
    isError: realtimeError,
  } = useRealtimePrices(
    symbols,
    !!ticker && symbols.length > 0
  );

  const { data: afterMarketData } = useAfterMarketData(stockId, !isToday);

  /* ===================== HISTORICAL ===================== */
  const daysToFetch = useMemo(() => {
    if (timeframe === 'today') return undefined;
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
    if (timeframe === 'today') return undefined;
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

  // Historical data fetch logic

  const {
    data: historicalData = {},
    isLoading: historicalLoading,
    isError: historicalError,
  } = useHistoricalPriceEod(
    symbols,
    daysToFetch,
    timeframe !== 'today' && symbols.length > 0
  );

  // Use StocksPriceDataHistory for the MAIN stock to ensure consistency with other charts
  const { data: priceHistory = [], isLoading: priceHistoryLoading } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: startDateIso },
      timeframe !== 'today' && !!stockId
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

  /* ===================== DATA PROCESSING ===================== */
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!effectiveMeta) return [];

    const allPoints =
      timeframe === 'today'
        ? realtimeBySymbol
          ? (() => {
              // Optimization: Pre-filter raw data to only include today's points BEFORE transformation
              const startOfToday = startOfDay(new Date());
              const filteredRawData: typeof realtimeBySymbol = {}; // Use same type structure

              Object.entries(realtimeBySymbol).forEach(([ticker, records]) => {
                // Ensure records is an array before filtering
                if (Array.isArray(records)) {
                  filteredRawData[ticker] = records.filter((r) => {
                    const rDate = new Date(r.date.replace(' ', 'T'));
                    return rDate >= startOfToday;
                  });
                }
              });

              return transformRealtimeToChart(
                filteredRawData,
                effectiveMeta,
                0
              );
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

            if (!priceHistory || priceHistory.length === 0) return basePoints;

            // During SPA ticker transitions, EOD can be momentarily empty while DB history is ready.
            // Bootstrap stock points directly from DB history to avoid transient "No data available".
            if (basePoints.length === 0) {
              return priceHistory
                .map((ph) => {
                  const dateRaw = ph.price_date || ph.captured_at;
                  const valRaw = ph.price_local_curr;
                  if (!dateRaw || valRaw == null) return null;
                  const dt = new Date(dateRaw);
                  const val =
                    typeof valRaw === 'number'
                      ? valRaw
                      : parseFloat(String(valRaw));
                  if (Number.isNaN(dt.getTime()) || Number.isNaN(val)) return null;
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
            }

            // Override stock values in basePoints
            return basePoints.map((p) => {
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
          })();

    // Append latest realtime point to historical data to show current price
    if (timeframe !== 'today' && realtimeBySymbol && effectiveMeta) {
      const stockTicker = effectiveMeta.stock_ticker;
      const rawRecords = realtimeBySymbol[stockTicker];

      if (Array.isArray(rawRecords) && rawRecords.length > 0) {
        // Find the absolute latest record for the MAIN stock
        const latestRecord = [...rawRecords]
          .sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
          )
          .pop();

        if (latestRecord) {
          const latestRealTime = new Date(latestRecord.date.replace(' ', 'T'));
          const lastHist = allPoints[allPoints.length - 1];

          if (lastHist) {
            const isSameDay =
              format(lastHist.time, 'yyyy-MM-dd') ===
              format(latestRealTime, 'yyyy-MM-dd');

            if (isSameDay) {
              // Merge: Update price to latest
              lastHist.stock = latestRecord.close;
              lastHist.time = latestRealTime;
              lastHist.volume = Math.max(
                lastHist.volume || 0,
                latestRecord.volume || 0
              );
            } else if (latestRealTime.getTime() > lastHist.time.getTime()) {
              allPoints.push({
                time: latestRealTime,
                stock: latestRecord.close,
                volume: latestRecord.volume,
              });
            }
          } else {
            allPoints.push({
              time: latestRealTime,
              stock: latestRecord.close,
              volume: latestRecord.volume,
            });
          }
        }
      }
    }

    // Append/Update After-Market Data
    if (
      !isToday &&
      Array.isArray(afterMarketData) &&
      afterMarketData.length > 0
    ) {
      console.log('[AfterMarket] Processing after-market data:', {
        count: afterMarketData.length,
        hasHistoricalData:
          !!historicalData && Object.keys(historicalData).length > 0,
        currentPointsCount: allPoints.length,
        timeframe,
      });

      const sortedAfterMarket = [...afterMarketData].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      // Create a map of after-market data by date for efficient lookup
      const afterMarketMap = new Map<string, (typeof sortedAfterMarket)[0]>();
      sortedAfterMarket.forEach((am) => {
        const dateKey = format(new Date(am.date), 'yyyy-MM-dd');
        afterMarketMap.set(dateKey, am);
      });

      // First pass: Update existing historical points with after-market data
      let updatedCount = 0;
      allPoints.forEach((point) => {
        const pointDateKey = format(point.time, 'yyyy-MM-dd');
        const amData = afterMarketMap.get(pointDateKey);

        if (amData) {
          console.log('[AfterMarket] Updating historical point:', {
            date: pointDateKey,
            oldPrice: point.stock,
            newPrice: amData.off_market_price,
            oldVolume: point.volume,
            newVolume: amData.off_market_volume,
          });

          // Update with after-market data
          const amTime = new Date(amData.date);
          amTime.setHours(23, 59, 59, 999); // End of day

          point.time = amTime;
          point.stock = amData.off_market_price;
          point.afterMarketVolume = amData.off_market_volume; // Store separately for stacked bars
          point.isAfterMarket = true;

          updatedCount++;
          // Remove from map so we know it's been processed
          afterMarketMap.delete(pointDateKey);
        }
      });

      console.log('[AfterMarket] Updated existing points:', updatedCount);

      // Second pass: Append any remaining after-market data that doesn't have historical points
      if (afterMarketMap.size > 0) {
        const lastHistTime =
          allPoints.length > 0
            ? allPoints[allPoints.length - 1].time.getTime()
            : 0;

        afterMarketMap.forEach((amData, dateKey) => {
          const amTime = new Date(amData.date);
          amTime.setHours(23, 59, 59, 999);
          const amTimestamp = amTime.getTime();

          // Only append if this date is AFTER the last historical point
          if (amTimestamp > lastHistTime) {
            console.log(
              '[AfterMarket] Appending new point (no historical data for this date):',
              {
                date: dateKey,
                price: amData.off_market_price,
                volume: amData.off_market_volume,
              }
            );

            allPoints.push({
              time: amTime,
              stock: amData.off_market_price,
              volume: amData.off_market_volume,
              isAfterMarket: true,
            });
          } else {
            console.log(
              '[AfterMarket] SKIPPED - Date is older than last historical point:',
              {
                date: dateKey,
                amTimestamp,
                lastHistTime,
                diff: amTimestamp - lastHistTime,
              }
            );
          }
        });
      }

      console.log('[AfterMarket] Final points count:', allPoints.length);
    }

    // Filter "today" data to only show today's data (remove stale previous day data)
    if (timeframe === 'today') {
      const startOfToday = startOfDay(new Date());
      // Filter in place or reassign
      const todayPoints = allPoints.filter((p) => p.time >= startOfToday);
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
    historicalData,
    startDate,
    afterMarketData, // Added afterMarketData to dependencies
    showPeer,
    showHSI,
    showForex,
    priceHistory,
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
    const times = chartPoints.map((p) => p.time.getTime());
    let min = Math.min(...times);
    let max = Math.max(...times);

    if (timeframe === 'today') {
      const today = new Date();
      const marketOpen = new Date(today);
      marketOpen.setHours(8, 30, 0, 0);
      min = marketOpen.getTime();
    }

    return {
      min,
      max,
    };
  }, [chartPoints, timeframe]);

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

  const activeOverlay = showForex
    ? 'forex'
    : showHSI
    ? 'benchmark'
    : showPeer
    ? 'peer'
    : null;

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
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
      },
      itemStyle: {
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
      },
      connectNulls: true, // Connect lines over gaps if desired
    },
  ];

  (series[0] as any).lineStyle!.color = COMPONENT_COLORS.PRICE_WHITE;
  (series[0] as any).itemStyle = { color: COMPONENT_COLORS.PRICE_WHITE };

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
          ? (params: any) => {
              if (!Array.isArray(params)) return '';
              const index = params[0].dataIndex;
              const dateLabel = categories[index];
              const dataPoint = chartPoints[index];
              const isAM = dataPoint?.isAfterMarket;
              let html = `<strong>${dateLabel}${
                isAM
                  ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
                  : ''
              }</strong><br/>`;
              params.forEach((p) => {
                const val = p.value[1];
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
          : (params: any) => {
              if (!params || !Array.isArray(params) || !params.length)
                return '';
              const date = new Date(params[0].axisValue);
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
              params.forEach((p) => {
                const val = p.value[1];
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
                  let displayVal = Number(val).toFixed(2);
                  if (Math.abs(val) < 1 && val !== 0) {
                    displayVal = Number(val).toPrecision(5);
                  }
                  html += `${p.seriesName}: ${displayVal}<br/>`;
                }
              });

              // Show volume breakdown with total (for intraday)
              const dataIndex = params.findIndex(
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
        onForexChange={setShowForex}
        onHSIChange={setShowHSI}
        onPeerChange={setShowPeer}
        timeframe={timeframe}
        onTimeframeChange={onTimeframeChange}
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
