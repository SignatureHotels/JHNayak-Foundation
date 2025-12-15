import { useMemo, useState } from 'react';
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
  const [selectedEventTime, setSelectedEventTime] = useState<number | null>(null);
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

    // 1. Filter and sort raw events
    const rawEvents = events
      .filter((e) => e.event_time)
      .map((e) => ({
        time: new Date(e.event_time as string),
        label: e.event_description || 'Event',
        description: e.event_description || '',
      }))
      .filter((e) => e.time.getTime() >= startTs)
      .sort((a, b) => a.time.getTime() - b.time.getTime());

    // 2. Group events by timestamp (or very close timestamp)
    const grouped: {
      time: Date;
      label: string;
      description: string;
      count: number;
      events: typeof rawEvents;
    }[] = [];

    rawEvents.forEach((ev) => {
      const lastGroup = grouped[grouped.length - 1];
      // Check if same time (within 1 min to be safe, but exact string match from API implies exact match)
      if (lastGroup && Math.abs(lastGroup.time.getTime() - ev.time.getTime()) < 60 * 1000) {
        lastGroup.events.push(ev);
        lastGroup.count += 1;
        // Update label to indicate multiple events
        lastGroup.label = `${lastGroup.count} Events`;
        lastGroup.description = 'Multiple events at this time';
      } else {
        grouped.push({
          time: ev.time,
          label: ev.label,
          description: ev.description,
          count: 1,
          events: [ev],
        });
      }
    });

    return grouped;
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
      // Flattened marker properties to fix warnings
      size: 18,
      strokeWidth: 2,
      fill: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
      tooltip: {
        enabled: true,
        showArrow: true,
        renderer: (params: any) => {
          const group = params.datum;
          if (!group) return '';

          const dateStr = group.time
            ? format(group.time as Date, 'MMM dd, yyyy')
            : '';

          let html = `<div style="max-width: 300px; white-space: normal;">`;
          html += `<div style="font-weight: bold; margin-bottom: 5px; color: #fff; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 3px; font-size: 12px;">${dateStr}</div>`;

          if (group.events && group.events.length > 0) {
            group.events.forEach((e: any) => {
              html += `<div style="margin-bottom: 4px; color: #ddd; font-size: 11px; line-height: 1.4; word-wrap: break-word;">• ${e.label}</div>`;
            });
          } else {
            html += `<div style="color: #ddd; font-size: 11px;">${group.label || 'Event'
              }</div>`;
          }
          html += `</div>`;

          return html;
        },
      },

      data: eventMarkers.map((group) => {
        // align marker to nearest price in window (fallback to last)
        const nearest =
          pricePoints.find(
            (p) =>
              Math.abs(p.time.getTime() - group.time.getTime()) <
              24 * 60 * 60 * 1000
          ) || pricePoints[pricePoints.length - 1];
        return {
          time: group.time,
          price: nearest ? nearest.price : undefined,
          label: group.label,
          description: group.description,
          count: group.count,
          events: group.events,
        };
      }),
    } as unknown as ChartSeries[number];
    series.push(scatterSeries);
  }



  const chartOptions: AgCartesianChartOptions = {
    data: pricePoints,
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

          </>
        )}
      </Box>
    </Box>
  );
};

export default CasualityChart;
