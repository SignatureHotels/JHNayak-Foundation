import { useMemo } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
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

  const startDateIso = useMemo(
    () => subDays(startOfDay(new Date()), 90).toISOString(),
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
  } = useHistoricalPriceEod(symbol ? [symbol] : [], 90, Boolean(symbol));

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
      // Smooth curve for nicer flow
      interpolation: { type: 'smooth' },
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
      // Disable tooltip; we render custom cards instead
      tooltip: {
        enabled: false,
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
        crosshair: {
          enabled: true,
          snap: true,
          stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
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
        crosshair: {
          enabled: true,
          snap: true,
          stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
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
          <>
            <AgCharts options={chartOptions} />
            {/* Event overlay cards */}
            {eventMarkers.length > 0 && pricePoints.length > 0 && (
              <Box sx={styles.overlay}>
                {eventMarkers
                  .filter((ev) => {
                    const minTime = pricePoints[0].time.getTime();
                    const maxTime =
                      pricePoints[pricePoints.length - 1].time.getTime();
                    const evTime = ev.time.getTime();
                    // Only show events within the visible chart range
                    return evTime >= minTime && evTime <= maxTime;
                  })
                  .map((ev, idx) => {
                    const minTime = pricePoints[0].time.getTime();
                    const maxTime =
                      pricePoints[pricePoints.length - 1].time.getTime();
                    const evTime = ev.time.getTime();
                    const pct =
                      maxTime === minTime
                        ? 0.5
                        : (evTime - minTime) / (maxTime - minTime);
                    const clampedPct = Math.min(0.9, Math.max(0.1, pct));
                    // align to nearest price for price display
                    const nearest =
                      pricePoints.find(
                        (p) =>
                          Math.abs(p.time.getTime() - ev.time.getTime()) <
                          24 * 60 * 60 * 1000
                      ) || pricePoints[pricePoints.length - 1];
                    return (
                      <Box
                        key={`${ev.time.toISOString()}-${idx}`}
                        sx={{
                          ...styles.eventCard,
                          left: `${clampedPct * 100}%`,
                        }}
                      >
                        <Typography sx={styles.eventTitle}>
                          {format(ev.time, 'MMM dd, yyyy')}
                        </Typography>
                        <Typography sx={styles.eventBody}>
                          {ev.label}
                        </Typography>
                        {nearest?.price != null && (
                          <Typography sx={styles.eventPrice}>
                            Close Price: {nearest.price.toFixed(2)}
                          </Typography>
                        )}
                      </Box>
                    );
                  })}
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default CasualityChart;
