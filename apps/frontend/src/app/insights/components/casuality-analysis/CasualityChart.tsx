import { useMemo } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ChartConfig } from '../../utils/constants';
import { useCasualityChartStyles } from './CasualityChart.styles';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useStocksEvents } from '../../../../api-hooks/insights/useStocksEvents';
import { subDays, startOfDay, format } from 'date-fns';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';

interface CasualityChartProps {
  stockId: number;
}

const CasualityChart = ({ stockId }: CasualityChartProps) => {
  const theme = useTheme();
  const styles = useCasualityChartStyles();
  const showPrice = true;
  const showEvents = true;
  const showReserve = false;

  const startDateIso = useMemo(
    () => subDays(startOfDay(new Date()), 30).toISOString(),
    []
  );

  const {
    data: priceHistory = [],
    isLoading: priceLoading,
    isError: priceError,
  } = useStocksPriceDataHistory(
    stockId,
    { startDate: startDateIso },
    !!stockId
  );

  // Ticker metadata -> symbol for EOD path
  const { data: chartMeta } = useStockChartMetadata(String(stockId), !!stockId);
  const symbol = chartMeta?.stock_ticker;

  const {
    data: eodBySymbol = {},
    isLoading: eodLoading,
    isError: eodError,
  } = useHistoricalPriceEod(symbol ? [symbol] : [], 30, Boolean(symbol));

  const priceHistoryFromEod = useMemo(() => {
    if (!symbol) return [];
    const rows = eodBySymbol[symbol];
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => ({
      captured_at: `${r.date}T00:00:00Z`,
      price_local_curr: r.close,
    }));
  }, [eodBySymbol, symbol]);

  const {
    data: events = [],
    isLoading: eventsLoading,
    isError: eventsError,
  } = useStocksEvents(stockId, !!stockId);

  const pricePoints = useMemo(() => {
    const source =
      symbol && priceHistoryFromEod.length > 0
        ? priceHistoryFromEod
        : priceHistory;
    return source
      .filter((p) => p.captured_at && p.price_local_curr != null)
      .map((p) => ({
        time: new Date(p.captured_at as string),
        price:
          typeof p.price_local_curr === 'number'
            ? p.price_local_curr
            : parseFloat(String(p.price_local_curr)) || 0,
      }))
      .sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [priceHistory, priceHistoryFromEod, symbol]);

  const eventMarkers = useMemo(() => {
    const startTs = new Date(startDateIso).getTime();
    return events
      .filter((e) => e.event_time)
      .map((e) => ({
        time: new Date(e.event_time as string),
        // show description as the primary text; fall back to a simple label
        label: e.event_description || 'Event',
        description: e.event_description || '',
      }))
      .filter((e) => e.time.getTime() >= startTs)
      .sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [events, startDateIso]);

  // Build series array based on visibility toggles
  type ChartSeries = NonNullable<AgCartesianChartOptions['series']>;
  const series: ChartSeries = [];

  if (showPrice) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'price',
      yName: 'Price',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showEvents) {
    const scatterSeries = {
      type: 'scatter',
      xKey: 'time',
      yKey: 'price',
      yName: 'Events',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
      marker: {
        enabled: true,
        size: 8,
        strokeWidth: 2,
        stroke: '#0b0c10',
        fill: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
      },
      tooltip: {
        // Anchor callout to the marker (gives the vertical stem)
        position: { type: 'node' } as { type: 'node' },
        renderer: ({
          datum,
        }: {
          datum: {
            time?: Date;
            price?: number;
            label?: string;
            description?: string;
          };
        }) => {
          const dateText =
            datum.time instanceof Date ? format(datum.time, 'MMM dd') : '';
          const priceText =
            datum.price !== undefined && datum.price !== null
              ? `${datum.price}`
              : '';
          return {
            title: datum.label || '',
            content: [`Date: ${dateText}`, `Price: ${priceText}`]
              .filter(Boolean)
              .join('\n'),
          };
        },
      },
      data: eventMarkers.map((ev) => {
        // align marker to nearest price in window (fallback to last)
        const nearest =
          pricePoints.find(
            (p) =>
              Math.abs(p.time.getTime() - ev.time.getTime()) <
              24 * 60 * 60 * 1000
          ) || pricePoints[pricePoints.length - 1];
        return {
          time: ev.time,
          price: nearest ? nearest.price : undefined,
          label: ev.label,
          description: ev.description,
        };
      }),
    } as unknown as ChartSeries[number];
    series.push(scatterSeries);
  }

  if (showReserve) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'price',
      yName: 'Causality 3',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_3_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  const annotations = useMemo(() => {
    if (!pricePoints.length) return [];

    const minPrice = Math.min(...pricePoints.map((p) => p.price ?? 0));

    return eventMarkers.map((ev) => {
      const nearest =
        pricePoints.find(
          (p) =>
            Math.abs(p.time.getTime() - ev.time.getTime()) < 24 * 60 * 60 * 1000
        ) || pricePoints[pricePoints.length - 1];

      const yValue = nearest?.price ?? minPrice;

      return {
        type: 'line',
        start: { x: ev.time, y: minPrice },
        end: { x: ev.time, y: yValue },
        stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
        strokeWidth: 2,
        label: {
          text: `${ev.label || ''}\n${ev.description || ''}`.trim(),
          background: {
            fill: '#0f172a',
            stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
            strokeWidth: 1,
            cornerRadius: 8,
            padding: 10,
          },
          color: 'white',
          fontSize: 12,
          position: 'top',
          connectorLine: {
            enabled: true,
            stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
            strokeWidth: 2,
          },
        },
      };
    });
  }, [eventMarkers, pricePoints]) as unknown as NonNullable<
    AgCartesianChartOptions['annotations']
  >;

  const chartOptions: AgCartesianChartOptions = {
    data: pricePoints,
    series,
    annotations,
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
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          format: '%b %d',
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        position: 'left',
        title: {
          enabled: false,
        },
        label: {
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        nice: true,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
              lineDash: [4, 4],
            },
          ],
        },
      },
    ],
    padding: {
      top: 10,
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
    <Box sx={styles.chartContainer}>
      <Box sx={styles.chartWrapper}>
        {priceLoading || eventsLoading || eodLoading ? (
          <Box
            sx={{ color: 'text.secondary', textAlign: 'center', width: '100%' }}
          >
            Loading chart...
          </Box>
        ) : priceError || eventsError || eodError ? (
          <Box sx={{ color: 'error.main', textAlign: 'center', width: '100%' }}>
            Unable to load data
          </Box>
        ) : pricePoints.length === 0 ? (
          <Box
            sx={{ color: 'text.secondary', textAlign: 'center', width: '100%' }}
          >
            No data available
          </Box>
        ) : (
          <AgCharts options={chartOptions} />
        )}
      </Box>
    </Box>
  );
};

export default CasualityChart;
