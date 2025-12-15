import { useMemo, useState } from 'react';
import { Box, useTheme, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { ChartConfig } from '../../utils/constants';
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

const CHART_STYLE = { height: 450 };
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

  const symbols = useMemo(() => {
    if (!metadata) return [];
    return Array.from(
      new Set([
        metadata.stock_ticker,
        metadata.peer_ticker,
        metadata.benchmark_ticker,
        metadata.forex_pairs?.[0],
      ].filter(Boolean))
    );
  }, [metadata]);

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
        ].filter(Boolean)
        : [],
    [metadata]
  );

  const {
    data: historicalBySymbol = {},
    isLoading: historicalLoading,
    isError: historicalError,
  } = useHistoricalPriceEod(
    historicalSymbols,
    timeframe === 'today' ? undefined : 365,
    timeframe !== 'today' && historicalSymbols.length > 0
  );

  /* ===================== CHART POINTS ===================== */
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!metadata) return [];

    if (isToday) {
      if (!realtimeBySymbol) return [];
      const points = transformRealtimeToChart(
        realtimeBySymbol,
        metadata,
        390 // 6.5 hours * 60 minutes
      );

      if (points.length === 0) return [];

      // Find the latest date in the data
      const latestPoint = points[points.length - 1];
      const latestDate = startOfDay(latestPoint.time);

      const start = latestDate;
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      return points
        .filter(
          (p) =>
            p.time.getTime() >= start.getTime() &&
            p.time.getTime() < end.getTime()
        )
        .sort((a, b) => a.time.getTime() - b.time.getTime());
    }

    const hist = transformHistoricalEodToChart(
      historicalBySymbol,
      metadata,
      startDate
    );

    return downsamplePoints(hist, timeframe).sort(
      (a, b) => a.time.getTime() - b.time.getTime()
    );
  }, [
    metadata,
    realtimeBySymbol,
    historicalBySymbol,
    startDate,
    timeframe,
    isToday,
  ]);

  /* ===================== AXES ===================== */
  const priceRange = calculatePriceRange(chartPoints, ['stock']);

  const activeOverlay =
    showForex ? 'forex' : showHSI ? 'benchmark' : showPeer ? 'peer' : null;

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

  const isHistorical = timeframe !== 'today';
  const isYearly = timeframe === '5y' || timeframe === '10y';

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
        color: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
      },
      connectNulls: true, // Connect lines over gaps if desired
    },
  ];

  if (showForex) {
    series.push({
      name: `FX (${metadata?.forex_pairs?.[0]})`,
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
      connectNulls: true,
    });
  }

  if (showHSI) {
    series.push({
      name: `Benchmark (${metadata?.benchmark_ticker})`,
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
      connectNulls: true,
    });
  }

  if (showPeer) {
    series.push({
      name: `Peer (${metadata?.peer_ticker})`,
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
  const categories = isHistorical ? chartPoints.map(p => format(p.time, isYearly ? 'yyyy' : 'MMM yyyy')) : [];

  const chartOptions: EChartsOption = useMemo(() => ({
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 1000,
    animationEasing: 'cubicOut',
    grid: { left: '5%', right: '5%', top: '8%', bottom: '5%' },
    xAxis: isHistorical ? {
      type: 'category' as const,
      data: categories,
    } : {
      type: 'time' as const,
      axisLabel: {
        formatter: (v: number) =>
          format(new Date(v), 'HH:mm'),
      },
    },
    yAxis: [
      {
        type: 'value',
        min: priceRange.min,
        max: priceRange.max,
        axisLabel: {
          formatter: (value: number) => value.toFixed(2),
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: alpha(themeColors.white, 0.1),
            type: 'dotted',
          },
        },
      },
      ...(activeOverlay
        ? [
          {
            type: 'value',
            min: rightAxisRange?.min,
            max: rightAxisRange?.max,
            axisLabel: {
              formatter: (value: number) => value.toFixed(2),
            },
            splitLine: {
              show: false,
            },
          },
        ]
        : []),
      ...(volumeRange
        ? [
          {
            type: 'value',
            min: volumeRange.min,
            max: volumeRange.max,
            axisLabel: {
              show: false,
            },
            splitLine: {
              show: false,
            },
          },
        ]
        : []),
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
          color: themeColors.white,
          width: 1,
        },
      },
      formatter: isHistorical ? (params: any[]) => {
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
          } else {
            html += `${p.seriesName}: ${val.toFixed(2)}<br/>`;
          }
        });
        return html;
      } : (params: any[]) => {
        if (!params.length) return '';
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
          } else {
            html += `${p.seriesName}: ${val.toFixed(2)}<br/>`;
          }
        });
        return html;
      },
    },
    series,
  }), [
    metadata,
    chartPoints,
    isHistorical,
    isYearly,
    timeframe,
    priceRange,
    rightAxisRange,
    activeOverlay,
    volumeRange,
    theme,
    categories,
  ]);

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
