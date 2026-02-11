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
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';
import {
  calculatePriceRange,
  PriceChartPoint,
  transformRealtimeToChart,
  transformHistoricalEodToChart,
} from '../../utils/price-chart-transforms';
import { subDays, startOfDay, format } from 'date-fns';
import {
  downsamplePoints,
  Timeframe,
} from '../../utils/historical-price-transform';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils/formater/formatCurrency';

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

  // const [timeframe, setTimeframe] = useState<Timeframe>('1m');
  const [showForex, setShowForex] = useState(false);
  const [showHSI, setShowHSI] = useState(false);
  const [showPeer, setShowPeer] = useState(false);
  // const [showMarketIndex, setShowMarketIndex] = useState(false);

  /* ===================== METADATA ===================== */
  const {
    data: metadata,
    isLoading: metaLoading,
    isError: metaError,
  } = useStockChartMetadata(ticker || '', !!ticker);

  const symbols = useMemo(() => {
    if (!metadata) return [];
    return Array.from(
      new Set(
        [
          metadata.stock_ticker,
          metadata.peer_ticker,
          metadata.benchmark_ticker,
          metadata.forex_pairs?.[0],
        ].filter((s): s is string => !!s)
      )
    );
  }, [metadata]);

  const isToday = timeframe === 'today';
  const isHistorical = timeframe !== 'today';

  /* ===================== REALTIME ===================== */
  /* ===================== REALTIME ===================== */
  const {
    data: realtimeBySymbol,
    isLoading: priceLoading,
    isError: priceError,
  } = useRealtimePrices(symbols, symbols.length > 0);

  /* ===================== HISTORICAL ===================== */
  /* ===================== HISTORICAL ===================== */
  const daysToFetch = useMemo(() => {
    if (timeframe === 'today') return undefined;
    const map: Record<Exclude<Timeframe, 'today'>, number> = {
      '1w': 10, // ~1 week + buffer
      '1m': 35, // ~1 month + buffer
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
  const { data: priceHistory = [] } = useStocksPriceDataHistory(
    stockId,
    { startDate: startDateIso },
    timeframe !== 'today' && !!stockId
  );

  // Fetch RSI Data
  const { data: rsiData } = useTechnicalIndicatorRSI(
    ticker || '',
    '1min',
    14,
    !!ticker
  );

  const latestRSI = useMemo(() => {
    if (!rsiData || rsiData.length === 0) return undefined;
    return rsiData[0].rsi;
  }, [rsiData]);

  /* ===================== DATA PROCESSING ===================== */
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!metadata) return [];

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
                filteredRawData[ticker] = records.filter(r => {
                  const rDate = new Date(r.date.replace(' ', 'T'));
                  return rDate >= startOfToday;
                });
              }
            });

            return transformRealtimeToChart(filteredRawData, metadata, 0);
          })()
          : []
        : (() => {
          // Merge logic: Use priceHistory for Stock, use historicalData for others
          const basePoints = transformHistoricalEodToChart(historicalData, metadata, startDate);

          if (!priceHistory || priceHistory.length === 0) return basePoints;

          // Create a map of Price History for efficient lookup
          // Key: timestamp (start of day or specific time, usually we want to match by date for EOD)
          const stockHistoryMap = new Map<number, number>();
          priceHistory.forEach(p => {
            const d = p.price_date ? new Date(p.price_date).getTime() :
              (p.captured_at ? new Date(p.captured_at).getTime() : 0);
            const val = p.price_local_curr !== undefined ?
              (typeof p.price_local_curr === 'number' ? p.price_local_curr : parseFloat(String(p.price_local_curr)))
              : undefined;

            if (d > 0 && val !== undefined && !Number.isNaN(val)) {
              // Determine if we need to normalize time to start of day? 
              // transformHistoricalEodToChart normalizes to start of day (via parseEodDate usually).
              // Let's assume priceHistory dates might have times. 
              // For EOD matching, we should normalized to YYYY-MM-DD or similar if basePoints are EOD.
              // But basePoints are `parseEodDate` which sets time to 00:00:00 UTC (or local depending on impl).
              // Let's check `parseEodDate` in price-chart-transforms: `new Date(value + 'T00:00:00Z')`?
              // Actually `price-chart-transforms.ts` sets it to `Date(value + 'T00:00:00Z')` usually.
              // Let's try to match exact timestamps first, or nearest.
              stockHistoryMap.set(d, val);
            }
          });

          // Override stock values in basePoints
          // Note: priceHistory might have "better" data (11.07) than historicalData (11.09 or old).
          // OR priceHistory might have different timestamps.
          // Strategy: Map basePoints. If we have a match in stockHistoryMap (by Day), use it.
          // Also, we might have points in priceHistory that are NOT in basePoints (e.g. today's close if historicalData is lagging).

          // Better Strategy: Rebuild points from union of all dates, but prioritizing priceHistory for stock.
          // A simple override for now:
          return basePoints.map(p => {
            // Try to find a matching price in priceHistory (by Date)
            // We'll approximate by checking if same day
            // Actually, simplest is if we trust stockHistoryMap keys are compatible
            // Let's assume priceHistory dates are ISO strings.

            // If implicit matching fails, we might miss the point. 
            // Let's try to find strictly by date string match if possible?
            // Since we don't have the string keys here easily, we'll iterate. 

            // optimization: find value with same YYYY-MM-DD
            const pDateStr = p.time.toISOString().split('T')[0];
            const match = priceHistory.find(ph => {
              const phDate = ph.price_date || ph.captured_at;
              return phDate && phDate.startsWith(pDateStr);
            });

            if (match && match.price_local_curr != null) {
              const val = typeof match.price_local_curr === 'number' ? match.price_local_curr : parseFloat(String(match.price_local_curr));
              return { ...p, stock: val };
            }
            return p;
          });
        })();

    // Append latest realtime point to historical data to show current price
    if (timeframe !== 'today' && realtimeBySymbol && metadata) {
      const realPoints = transformRealtimeToChart(realtimeBySymbol, metadata, 1);
      const latestReal = realPoints[realPoints.length - 1];
      const lastHist = allPoints[allPoints.length - 1];

      if (latestReal && latestReal.stock !== undefined) {
        const realTime = latestReal.time.getTime();
        const lastHistTime = lastHist ? lastHist.time.getTime() : 0;

        if (realTime > lastHistTime) {
          allPoints.push(latestReal);
        }
      }
    }

    // Filter "today" data to only show today's data (remove stale previous day data)
    if (timeframe === 'today') {
      const startOfToday = startOfDay(new Date());
      // Filter in place or reassign
      const todayPoints = allPoints.filter(p => p.time >= startOfToday);
      // Sort
      return todayPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
    }

    const sorted = [...allPoints].sort(
      (a, b) => a.time.getTime() - b.time.getTime()
    );

    return downsamplePoints(sorted, timeframe);
  }, [
    timeframe,
    metadata,
    realtimeBySymbol,
    historicalData,
    startDate,
    showPeer,
    showHSI,
    showForex,
  ]);

  useEffect(() => {
    if (timeframe === 'today' && !priceLoading && chartPoints.length === 0) {
      onTimeframeChange('1w');
    }
  }, [timeframe, priceLoading, chartPoints.length, onTimeframeChange]);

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

  const priceRange = calculatePriceRange(chartPoints, ['stock']);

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
      name: metadata?.stock_ticker ?? 'Price',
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
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR, // Note: This seems to be using Market Index color for Price? Should be unrelated.
      },
      itemStyle: {
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR, // Changing this to a distinct Price color or Theme Primary
      },
      connectNulls: true, // Connect lines over gaps if desired
    },
  ];

  // Fix Price Color to use a specific distinct color (e.g. White or Theme Primary)
  // Assuming 'Price' should probably be Primary/White and not share Purple with Market Index if Market Index is Purple.
  // Code above uses MARKET_INDEX_COLOR for Price. Let's fix that too.
  (series[0] as any).lineStyle!.color = COMPONENT_COLORS.PRICE_WHITE; // Or a standard primary color
  (series[0] as any).itemStyle = { color: COMPONENT_COLORS.PRICE_WHITE };

  if (showForex) {
    series.push({
      name: 'FX (' + (metadata?.forex_pairs?.[0] || '') + ')',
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
      name: 'Benchmark (' + (metadata?.benchmark_ticker || '') + ')',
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
      name: 'Peer (' + (metadata?.peer_ticker || '') + ')',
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

  // if (showMarketIndex) {
  //   series.push({
  //     name: 'Market Index (' + (marketIndexTicker || '') + ')',
  //     type: 'line',
  //     data: isHistorical
  //       ? chartPoints.map((p, i) => [i, typeof p.marketIndex === 'number' ? p.marketIndex : null])
  //       : chartPoints
  //         .filter((p) => typeof p.marketIndex === 'number')
  //         .map((p) => [p.time.getTime(), p.marketIndex]),
  //     yAxisIndex: 1,
  //     symbol: 'none',
  //     smooth: true,
  //     animation: true,
  //     animationDuration: 1000,
  //     animationEasing: 'cubicOut',
  //     lineStyle: {
  //       width: 2,
  //       color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
  //     },
  //     itemStyle: { color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR },
  //     connectNulls: true,
  //   });
  // }

  if (volumeRange) {
    series.push({
      name: 'Volume',
      type: 'bar',
      data: isHistorical
        ? chartPoints.map((p, i) => [i, (p.volume || 0) / 1000000])
        : chartPoints.map((p) => [p.time.getTime(), (p.volume || 0) / 1000000]),
      yAxisIndex: 2,
      itemStyle: {
        color: alpha(themeColors.white, 0.6),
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
          min: (value) => Math.floor(value.min * 0.99),
          max: (value) => Math.ceil(value.max * 1.01),
          axisLabel: {
            color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
            formatter: (val: number) =>
              formatCurrency(val, 2, metadata?.local_currency),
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
            let html = `<strong>${dateLabel}</strong><br/>`;
            params.forEach((p) => {
              const val = p.value[1];
              if (val == null) return;
              if (p.seriesName === 'Volume') {
                const rawVolume = val * 1000000;
                let volStr = '';
                if (rawVolume >= 1000000) {
                  volStr = `${(rawVolume / 1000000).toFixed(2)}M`;
                } else if (rawVolume >= 1000) {
                  volStr = `${(rawVolume / 1000).toFixed(2)}K`;
                } else {
                  volStr = rawVolume.toFixed(0);
                }
                html += `${p.seriesName}: ${volStr}<br/>`;
              } else if (p.seriesName === metadata?.stock_ticker) {
                html += `${p.seriesName}: ${formatCurrency(
                  Number(val),
                  2,
                  metadata?.local_currency
                )}<br/>`;
              } else {
                html += `${p.seriesName}: ${Number(val).toFixed(2)}<br/>`;
              }
            });
            return html;
          }
          : (params: any) => {
            if (!params || !Array.isArray(params) || !params.length)
              return '';
            const date = new Date(params[0].axisValue);
            const dateLabel = format(date, 'MMM dd, HH:mm');
            let html = `<strong>${dateLabel}</strong><br/>`;
            params.forEach((p) => {
              const val = p.value[1];
              if (val == null) return;
              if (p.seriesName === 'Volume') {
                const rawVolume = val * 1000000;
                let volStr = '';
                if (rawVolume >= 1000000) {
                  volStr = `${(rawVolume / 1000000).toFixed(2)}M`;
                } else if (rawVolume >= 1000) {
                  volStr = `${(rawVolume / 1000).toFixed(2)}K`;
                } else {
                  volStr = rawVolume.toFixed(0);
                }
                html += `${p.seriesName}: ${volStr}<br/>`;
              } else if (p.seriesName === metadata?.stock_ticker) {
                html += `${p.seriesName}: ${formatCurrency(
                  Number(val),
                  2,
                  metadata?.local_currency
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
      priceRange,
      rightAxisRange,
      activeOverlay,
      volumeRange,
      categories,
    ]
  );

  const isLoading = metaLoading || (isToday ? priceLoading : historicalLoading);
  const hasError = metaError || (isToday ? priceError : historicalError);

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
