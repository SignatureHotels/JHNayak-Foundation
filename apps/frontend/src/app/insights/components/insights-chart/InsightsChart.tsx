import { useMemo, useState } from 'react';
import { Box, useTheme, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { ChartHeader, ChartLegend } from './';
import { useInsightsChartStyles } from './InsightsChart.styles';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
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

interface InsightsChartProps {
  stockId: number;
  ticker?: string;
}

const CHART_STYLE = { height: 450, width: '100%' };
const CHART_OPTS = { renderer: 'svg' as const, locale: 'en' };

const InsightsChart = ({ stockId, ticker }: InsightsChartProps) => {
  const theme = useTheme();
  const styles = useInsightsChartStyles();

  const [timeframe, setTimeframe] = useState<Timeframe>('today');
  const [showForex, setShowForex] = useState(false);
  const [showHSI, setShowHSI] = useState(false);
  const [showPeer, setShowPeer] = useState(false);
  const [showMarketIndex, setShowMarketIndex] = useState(false);

  /* ===================== METADATA ===================== */
  const {
    data: metadata,
    isLoading: metaLoading,
    isError: metaError,
  } = useStockChartMetadata(ticker || '', !!ticker);

  // Use benchmark ticker from metadata as the Market Index
  const marketIndexTicker = useMemo(() => {
    return metadata?.benchmark_ticker;
  }, [metadata]);

  const symbols = useMemo(() => {
    if (!metadata) return [];
    return Array.from(
      new Set([
        metadata.stock_ticker,
        metadata.peer_ticker,
        metadata.benchmark_ticker,
        metadata.forex_pairs?.[0],
        marketIndexTicker,
      ].filter((s): s is string => !!s))
    );
  }, [metadata, marketIndexTicker]);

  const isToday = timeframe === 'today';

  /* ===================== REALTIME ===================== */
  const {
    data: realtimeBySymbol,
    isLoading: priceLoading,
    isError: priceError,
  } = useRealtimePrices(symbols, symbols.length > 0 && isToday);

  /* ===================== HISTORICAL ===================== */
  const startDate = useMemo(() => {
    if (timeframe === 'today') return undefined;
    const base = startOfDay(new Date());
    const map: Record<Exclude<Timeframe, 'today'>, number> = {
      '6m': 180,
      '1y': 365,
      '5y': 1825,
      '10y': 3650,
    };
    return subDays(base, map[timeframe]);
  }, [timeframe]);

  const historicalSymbols = useMemo(
    () =>
      metadata
        ? [
          metadata.stock_ticker,
          metadata.peer_ticker,
          metadata.benchmark_ticker,
          metadata.forex_pairs?.[0],
          marketIndexTicker,
        ].filter((s): s is string => !!s)
        : [],
    [metadata, marketIndexTicker]
  );

  const {
    data: historicalBySymbol = {},
    isLoading: historicalLoading,
    isError: historicalError,
  } = useHistoricalPriceEod(
    historicalSymbols,
    timeframe === 'today' ? undefined : 3650, // Fetch ample history
    timeframe !== 'today' && historicalSymbols.length > 0
  );

  /* ===================== DATA PROCESSING ===================== */
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!metadata) return [];

    if (timeframe === 'today') {
      if (!realtimeBySymbol) return [];
      const points = transformRealtimeToChart(
        realtimeBySymbol,
        metadata,
        390, // 6.5 hours * 60 minutes
        marketIndexTicker
      );

      if (points.length === 0) return [];

      // Sort by time just in case
      return points.sort((a, b) => a.time.getTime() - b.time.getTime());
    }

    // Historical
    const hist = transformHistoricalEodToChart(
      historicalBySymbol,
      metadata,
      startDate,
      marketIndexTicker
    );

    return downsamplePoints(hist, timeframe).sort(
      (a, b) => a.time.getTime() - b.time.getTime()
    );
  }, [
    timeframe,
    metadata,
    realtimeBySymbol,
    historicalBySymbol,
    startDate,
    marketIndexTicker
  ]);

  const isHistorical = timeframe !== 'today';

  /* ===================== AXES ===================== */
  const priceRange = calculatePriceRange(chartPoints, ['stock']);

  const activeOverlay =
    showForex ? 'forex' : showHSI ? 'benchmark' : showPeer ? 'peer' : showMarketIndex ? 'marketIndex' : null;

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
    const scaledValues = values.map(v => v / 1000000);
    const min = 0;
    // Scale max up significantly so bars only take up bottom portion of chart
    const max = Math.max(...scaledValues) * 4;
    return { min, max };
  }, [chartPoints]);

  /* ===================== SERIES ===================== */
  const series: EChartsOption['series'] = [
    {
      name: metadata?.stock_ticker ?? 'Price',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [i, typeof p.stock === 'number' ? p.stock : null])
        : chartPoints
          .filter((p) => typeof p.stock === 'number')
          .map((p) => [p.time.getTime(), p.stock]),
      yAxisIndex: 0,
      symbol: 'none',
      smooth: true,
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
  (series[0] as any).lineStyle!.color = COMPONENT_COLORS.PRICE_RED; // Or a standard primary color
  (series[0] as any).itemStyle = { color: COMPONENT_COLORS.PRICE_RED };


  if (showForex) {
    series.push({
      name: 'FX (' + (metadata?.forex_pairs?.[0] || '') + ')',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [i, typeof p.forex === 'number' ? p.forex : null])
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
        ? chartPoints.map((p, i) => [i, typeof p.benchmark === 'number' ? p.benchmark : null])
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
        ? chartPoints.map((p, i) => [i, typeof p.peer === 'number' ? p.peer : null])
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

  if (showMarketIndex) {
    series.push({
      name: 'Market Index (' + (marketIndexTicker || '') + ')',
      type: 'line',
      data: isHistorical
        ? chartPoints.map((p, i) => [i, typeof p.marketIndex === 'number' ? p.marketIndex : null])
        : chartPoints
          .filter((p) => typeof p.marketIndex === 'number')
          .map((p) => [p.time.getTime(), p.marketIndex]),
      yAxisIndex: 1,
      symbol: 'none',
      smooth: true,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      lineStyle: {
        width: 2,
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
      },
      itemStyle: { color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR },
      connectNulls: true,
    });
  }

  if (volumeRange) {
    series.push({
      name: 'Volume',
      type: 'bar',
      data: isHistorical
        ? chartPoints
          .map((p, i) => [i, (p.volume || 0) / 1000000])
        : chartPoints
          .map((p) => [p.time.getTime(), (p.volume || 0) / 1000000]),
      yAxisIndex: activeOverlay ? 2 : 1,
      itemStyle: {
        color: alpha(themeColors.white, 0.2),
      },
      barWidth: isHistorical ? '60%' : '20%',
    });
  }

  /* ===================== OPTIONS ===================== */
  const chartOptions: EChartsOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      animation: true as const,
      animationDuration: 1000,
      animationEasing: 'cubicOut' as const,
      grid: {
        left: '0%',
        right: '0%',
        top: '10%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: {
        type: 'time' as const,
        boundaryGap: ['0%', '0%'] as [string, string],
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          formatter: (value: number) => {
            const date = new Date(value);
            return isToday ? format(date, 'HH:mm') : format(date, 'MMM dd');
          },
        },
        splitLine: {
          show: true,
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
            formatter: (val: number) => val.toFixed(2),
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
              type: 'dashed' as const,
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
        axisPointer: {
          type: 'line',
        },
        formatter: (params: any) => {
          if (!params || !params.length) return '';
          const pList = params as any[];
          const date = new Date(pList[0].axisValue);
          const dateLabel = format(date, 'MMM dd, HH:mm');
          let html = '<strong>' + dateLabel + '</strong><br/>';
          pList.forEach((p) => {
            const val = p.value[1];
            if (val == null) return;
            if (p.seriesName === 'Volume') {
              const rawVolume = val * 1000000;
              let volStr = '';
              if (rawVolume >= 1000000) {
                volStr = (rawVolume / 1000000).toFixed(2) + ' M';
              } else if (rawVolume >= 1000) {
                volStr = (rawVolume / 1000).toFixed(2) + ' K';
              } else {
                volStr = rawVolume.toFixed(0);
              }
              html += p.seriesName + ': ' + volStr + ' <br />';
            } else {
              // Smart formatter for tooltip
              let displayVal = val.toFixed(2);
              if (Math.abs(val) < 1 && val !== 0) {
                displayVal = val.toPrecision(5);
              }
              html += p.seriesName + ': ' + displayVal + ' <br />';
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
    ]
  );

  const isLoading =
    metaLoading || (isToday ? priceLoading : historicalLoading);
  const hasError = metaError || (isToday ? priceError : historicalError);

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <ChartHeader
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
        showMarketIndex={showMarketIndex}
        onForexChange={setShowForex}
        onHSIChange={setShowHSI}
        onPeerChange={setShowPeer}
        onMarketIndexChange={setShowMarketIndex}
        timeframe={timeframe}
        onTimeframeChange={setTimeframe}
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
            Loading chart...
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
        showMarketIndex={showMarketIndex}
      />
    </CardLayout>
  );
};

export default InsightsChart;
