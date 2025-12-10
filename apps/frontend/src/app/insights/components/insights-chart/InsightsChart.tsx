import { useMemo, useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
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
import { subDays, startOfDay } from 'date-fns';
import { downsamplePoints, Timeframe } from '../../utils/historical-price-transform';

interface InsightsChartProps {
  stockId: number;
  ticker?: string;
}

const InsightsChart = ({ stockId, ticker }: InsightsChartProps) => {
  const theme = useTheme();
  const styles = useInsightsChartStyles();
  // Default: price only; overlays start off
  const [timeframe, setTimeframe] = useState<Timeframe>('today');
  const [showForex, setShowForex] = useState(false);
  const [showHSI, setShowHSI] = useState(false);
  const [showPeer, setShowPeer] = useState(false);
  const [showMarketIndex, setShowMarketIndex] = useState(false);

  // Fetch metadata for this ticker (peer, benchmark, forex pairs)
  const {
    data: metadata,
    isLoading: metaLoading,
    isError: metaError,
  } = useStockChartMetadata(ticker || '', !!ticker);

  // Build symbol list once metadata is available
  const symbols = useMemo(() => {
    if (!metadata) return [];
    const unique = new Set<string>();
    unique.add(metadata.stock_ticker);
    if (metadata.peer_ticker) unique.add(metadata.peer_ticker);
    if (metadata.benchmark_ticker) unique.add(metadata.benchmark_ticker);
    if (metadata.forex_pairs?.length) unique.add(metadata.forex_pairs[0]);
    return Array.from(unique);
  }, [metadata]);

  const isToday = timeframe === 'today';

  // Poll real-time prices every minute via backend proxy (only for today)
  const {
    data: realtimeBySymbol,
    isLoading: priceLoading,
    isError: priceError,
  } = useRealtimePrices(symbols, symbols.length > 0 && isToday);

  // Historical price data for non-today ranges
  const startDate = useMemo(() => {
    if (timeframe === 'today') return undefined;
    const todayStart = startOfDay(new Date());
    switch (timeframe) {
      case '6m':
        return subDays(todayStart, 180);
      case '1y':
        return subDays(todayStart, 365);
      case '5y':
        return subDays(todayStart, 1825);
      case '10y':
        return subDays(todayStart, 3650);
      default:
        return undefined;
    }
  }, [timeframe]);

  // EOD historical data (multi-symbol) for non-today ranges
  const historicalSymbols = useMemo(
    () =>
      metadata
        ? [
            metadata.stock_ticker,
            metadata.peer_ticker,
            metadata.benchmark_ticker,
            metadata.forex_pairs?.[0],
          ].filter(Boolean) as string[]
        : [],
    [metadata]
  );

  const daysLookup: Record<Exclude<typeof timeframe, 'today'>, number> = {
    '6m': 180,
    '1y': 365,
    '5y': 1825,
    '10y': 3650,
  };

  const {
    data: historicalBySymbol = {},
    isLoading: historicalLoading,
    isError: historicalError,
  } = useHistoricalPriceEod(
    historicalSymbols,
    timeframe === 'today' ? undefined : daysLookup[timeframe] || undefined,
    timeframe !== 'today' && historicalSymbols.length > 0
  );

  // Transform raw data into chart points
  const chartPoints: PriceChartPoint[] = useMemo(() => {
    if (!metadata) return [];
    if (isToday) {
      if (!realtimeBySymbol) return [];
      // Full trading day window (~390 minutes)
      return transformRealtimeToChart(realtimeBySymbol, metadata, 390);
    }

    // Historical path via EOD data
    const histPoints = transformHistoricalEodToChart(
      historicalBySymbol,
      metadata,
      startDate
    );
    return downsamplePoints(histPoints, timeframe);
  }, [
    metadata,
    realtimeBySymbol,
    isToday,
    historicalBySymbol,
    startDate,
    timeframe,
  ]);

  const isLoading =
    metaLoading || (isToday ? priceLoading : historicalLoading);
  const hasError = metaError || (isToday ? priceError : historicalError);
  const hasData = chartPoints.length > 0;

  const forexLabel = metadata?.forex_pairs?.[0]
    ? `FX (${metadata.forex_pairs[0]})`
    : undefined;
  const benchmarkLabel = metadata?.benchmark_ticker
    ? `Benchmark (${metadata.benchmark_ticker})`
    : undefined;
  const peerLabel = metadata?.peer_ticker
    ? `Peer (${metadata.peer_ticker})`
    : undefined;
  const priceLabel = metadata?.stock_ticker
    ? `Price (${metadata.stock_ticker})`
    : 'Price';

  // Visible series for axes calculations
  // Only one overlay can be active at a time (radio behavior)
  const activeOverlay: 'forex' | 'benchmark' | 'peer' | 'marketIndex' | null =
    useMemo(() => {
      if (showForex) return 'forex';
      if (showHSI) return 'benchmark';
      if (showPeer) return 'peer';
      if (showMarketIndex) return 'marketIndex';
      return null;
    }, [showForex, showHSI, showPeer, showMarketIndex]);

  // Left axis: always stock only
  const priceRange = calculatePriceRange(chartPoints, ['stock']);

  // Right axis: use the active overlay's raw values (not deltas). If no overlay, disable.
  const rightAxisRange = useMemo(() => {
    if (!activeOverlay) return null;
    const keyMap: Record<
      'forex' | 'benchmark' | 'peer' | 'marketIndex',
      'forex' | 'benchmark' | 'peer'
    > = {
      forex: 'forex',
      benchmark: 'benchmark',
      peer: 'peer',
      marketIndex: 'benchmark', // placeholder if needed in future
    };
    const key = keyMap[activeOverlay];
    const values: number[] = [];
    chartPoints.forEach((p) => {
      const v = p[key];
      if (typeof v === 'number') values.push(v);
    });
    if (values.length === 0) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min || Math.abs(min || 1)) * 0.01; // 1% pad or small pad
    return {
      min: min - padding,
      max: max + padding,
    };
  }, [activeOverlay, chartPoints]);

  // Build series array based on visibility toggles
  const series: AgCartesianChartOptions['series'] = [];

  if (showForex) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'forex',
      yName: 'Forex',
      stroke: ChartConfig.RSI_CHART.FOREX_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
    // Invisible helper series for right-axis range (forex change)
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'forexChange',
      stroke: 'transparent',
      strokeWidth: 0,
      marker: { enabled: false },
      tooltip: { enabled: false },
    });
  }

  if (showHSI) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'benchmark',
      yName: 'Benchmark',
      stroke: ChartConfig.RSI_CHART.HSI_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'benchmarkChange',
      stroke: 'transparent',
      strokeWidth: 0,
      marker: { enabled: false },
      tooltip: { enabled: false },
    });
  }

  if (showPeer) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'peer',
      yName: 'Peer',
      stroke: ChartConfig.RSI_CHART.PEER_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'peerChange',
      stroke: 'transparent',
      strokeWidth: 0,
      marker: { enabled: false },
      tooltip: { enabled: false },
    });
  }

  // Always show main stock line
  series.push({
    type: 'line',
    xKey: 'time',
    yKey: 'stock',
    yName: 'Stock',
    stroke: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    strokeWidth: 2,
    marker: {
      enabled: false,
    },
  });
  series.push({
    type: 'line',
    xKey: 'time',
    yKey: 'stockChange',
    stroke: 'transparent',
    strokeWidth: 0,
    marker: { enabled: false },
    tooltip: { enabled: false },
  });

  const chartOptions: AgCartesianChartOptions = {
    data: chartPoints,
    series,
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
    legend: {
      enabled: false, // Custom legend below
    },
    axes: [
      {
        type: 'time',
        position: 'bottom',
        title: {
          enabled: false,
        },
        label: {
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          format:
            timeframe === 'today'
              ? '%H:%M'
              : timeframe === '6m' || timeframe === '1y'
              ? '%b'
              : '%Y',
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        keys: ['stock'],
        position: 'left',
        title: {
          enabled: false,
        },
        label: {
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        min: priceRange.min,
        max: priceRange.max,
        nice: true,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        keys: ['forex', 'benchmark', 'peer'],
        position: 'right',
        title: {
          enabled: false,
        },
        label: {
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          formatter: (params: { value: number }) => {
            const val = params.value;
            return `${val.toFixed(2)}`;
          },
        },
        min: rightAxisRange?.min,
        max: rightAxisRange?.max,
        nice: true,
        gridLine: {
          enabled: false,
        },
      },
    ],
    padding: {
      top: 8,
      right: 5,
      bottom: 5,
      left: 5,
    },
    animation: {
      duration: 1000,
      enabled: true,
    },
  };

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <Box sx={styles.headerContainer}>
        <ChartHeader
          showForex={showForex}
          showHSI={showHSI}
          showPeer={showPeer}
          showMarketIndex={showMarketIndex}
          onForexChange={setShowForex}
          onHSIChange={setShowHSI}
          onPeerChange={setShowPeer}
          onMarketIndexChange={setShowMarketIndex}
          forexLabel={forexLabel}
          benchmarkLabel={benchmarkLabel}
          peerLabel={peerLabel}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
        />
      </Box>
      <Box sx={styles.chartContainer}>
        {isLoading && (
          <Box
            sx={{ color: 'text.secondary', textAlign: 'center', width: '100%' }}
          >
            Loading chart...
          </Box>
        )}
        {!isLoading && hasError && (
          <Box sx={{ color: 'error.main', textAlign: 'center', width: '100%' }}>
            Unable to load chart data
          </Box>
        )}
        {!isLoading && !hasError && !hasData && (
          <Box
            sx={{ color: 'text.secondary', textAlign: 'center', width: '100%' }}
          >
            No data available
          </Box>
        )}
        {!isLoading && !hasError && hasData && (
          <AgCharts options={chartOptions} />
        )}
      </Box>
      <ChartLegend
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
        showMarketIndex={showMarketIndex}
        priceLabel={priceLabel}
        forexLabel={forexLabel}
        benchmarkLabel={benchmarkLabel}
        peerLabel={peerLabel}
      />
    </CardLayout>
  );
};

export default InsightsChart;
