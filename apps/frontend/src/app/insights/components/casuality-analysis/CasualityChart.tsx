import { useMemo } from 'react';
import { Box, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { ChartConfig } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCasualityChartStyles } from './CasualityChart.styles';
import { useStocksEvents } from '../../../../api-hooks/insights/useStocksEvents';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { subDays, startOfDay, format, isSameDay, parseISO } from 'date-fns';
import { Timeframe } from '../../utils/historical-price-transform';

import { transformRealtimeToChart } from '../../utils/price-chart-transforms';
import { formatCurrency } from '../../../../utils/formater/formatCurrency';
import { StockChartMetadata } from '../../../../api/insights/insights';
import { normalizeTickerForInsights } from '../../../../utils/normalizeTickerForInsights';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import {
  getPriceAxisScale,
  getPriceDecimalsForRange,
} from '../../utils/price-formatting';

interface CasualityChartProps {
  stockId: number;
  ticker?: string;
  globalTimeframe: Timeframe;
}

const CasualityChart = ({
  stockId,
  ticker,
  globalTimeframe,
}: CasualityChartProps) => {
  const styles = useCasualityChartStyles();

  const startDateIso = useMemo(() => {
    let days = 90;
    if (globalTimeframe === 'today') days = 0; // Today
    else if (globalTimeframe === '1w') days = 7;
    else if (globalTimeframe === '1m') days = 30;
    else if (globalTimeframe === '2m') days = 60;
    else if (globalTimeframe === '6m') days = 180;
    else if (globalTimeframe === '1y') days = 365;
    else if (globalTimeframe === '5y') days = 1825;
    else if (globalTimeframe === '10y') days = 3650;
    return subDays(startOfDay(new Date()), days).toISOString();
  }, [globalTimeframe]);

  const isToday = globalTimeframe === 'today';
  // Metadata for realtime transform and currency
  const { data: metadata } = useStockChartMetadata(ticker || '', !!ticker);

  const fallbackStockTicker = useMemo(
    () => normalizeTickerForInsights(ticker),
    [ticker]
  );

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

  // Realtime: use FMP listing symbol from metadata (.L for UK), not URL canonical (.GB)
  const symbols = useMemo(
    () => (effectiveMeta?.stock_ticker ? [effectiveMeta.stock_ticker] : []),
    [effectiveMeta?.stock_ticker]
  );
  const {
    data: realtimeBySymbol,
    isLoading: realtimeLoading,
    isError: realtimeError,
  } = useRealtimePrices(symbols, !!ticker && symbols.length > 0);

  const { data: afterMarketData } = useAfterMarketData(stockId, !isToday);

  const eodDaysToFetch = useMemo((): number | undefined => {
    if (isToday) return undefined;
    const map: Record<Exclude<Timeframe, 'today'>, number> = {
      '1w': 10,
      '1m': 35,
      '2m': 68,
      '6m': 185,
      '1y': 370,
      '5y': 1850,
      '10y': 3700,
    };
    return map[globalTimeframe];
  }, [isToday, globalTimeframe]);

  const {
    data: historicalEod = {},
    isLoading: eodLoading,
    isError: eodError,
  } = useHistoricalPriceEod(
    symbols,
    eodDaysToFetch,
    !isToday && !!ticker && symbols.length > 0
  );

  const { data: dbPriceHistory = [], isLoading: dbPriceLoading } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: startDateIso },
      !isToday && !!stockId
    );

  const {
    data: events = [],
    isLoading: eventsLoading,
    isError: eventsError,
  } = useStocksEvents(stockId, !!stockId);

  const pricePoints = useMemo(() => {
    if (isToday) {
      if (!effectiveMeta || !realtimeBySymbol) return [];
      // transformRealtimeToChart returns PriceChartPoint[]
      // We map it to { time, price } to match existing local structure
      const realPoints = transformRealtimeToChart(
        realtimeBySymbol,
        effectiveMeta,
        0
      ); // 0 = no limit

      const startOfToday = startOfDay(new Date());
      const filteredRealPoints = realPoints.filter(
        (p) => p.time >= startOfToday
      );

      return filteredRealPoints
        .filter((p) => typeof p.stock === 'number')
        .map((p) => ({
          time: p.time,
          price: p.stock as number,
        }))
        .sort((a, b) => a.time.getTime() - b.time.getTime());
    }

    const startObj = new Date(startDateIso);
    const historicalPointsFromDb =
      Array.isArray(dbPriceHistory) && dbPriceHistory.length > 0
        ? dbPriceHistory
            .map((row) => {
              const raw = row.price_date || row.captured_at;
              if (!raw) return null;
              const day = startOfDay(new Date(raw));
              const priceRaw = row.price_local_curr ?? row.closing_price_local_curr;
              const price =
                typeof priceRaw === 'number'
                  ? priceRaw
                  : typeof priceRaw === 'string'
                  ? parseFloat(priceRaw)
                  : null;
              if (!Number.isFinite(price as number)) return null;
              return { time: day, price: price as number };
            })
            .filter((p): p is { time: Date; price: number } => !!p)
        : [];

    const historicalPointsFromEod =
      effectiveMeta?.stock_ticker
        ? (historicalEod[effectiveMeta.stock_ticker] ?? [])
            .map((row) => {
              const day = startOfDay(parseISO(row.date));
              return {
                time: day,
                price: row.close,
              };
            })
        : [];

    const historicalPoints = (historicalPointsFromDb.length > 0
      ? historicalPointsFromDb
      : historicalPointsFromEod)
      .filter((p) => !Number.isNaN(p.time.getTime()) && p.time >= startObj)
      .sort((a, b) => a.time.getTime() - b.time.getTime());

    // Append Realtime Point to Historical Series if available and newer
    if (!isToday && effectiveMeta && realtimeBySymbol) {
      const realPoints = transformRealtimeToChart(
        realtimeBySymbol,
        effectiveMeta,
        1
      );
      const latestReal = realPoints[realPoints.length - 1];
      const lastHist = historicalPoints[historicalPoints.length - 1];

      if (latestReal && latestReal.stock !== undefined) {
        const realTime = latestReal.time.getTime();
        const lastHistTime = lastHist ? lastHist.time.getTime() : 0;

        if (lastHist) {
          // Check if same day
          const isSameDay =
            format(lastHist.time, 'yyyy-MM-dd') ===
            format(latestReal.time, 'yyyy-MM-dd');

          if (isSameDay) {
            // Update existing point
            lastHist.time = latestReal.time;
            lastHist.price = latestReal.stock as number;
          } else if (realTime > lastHistTime) {
            // New day, append
            historicalPoints.push({
              time: latestReal.time,
              price: latestReal.stock as number,
            });
          }
        } else if (realTime > lastHistTime) {
          // No history, append
          historicalPoints.push({
            time: latestReal.time,
            price: latestReal.stock as number,
          });
        }
      }
    }

    // Append/Update After-Market Data
    if (
      !isToday &&
      Array.isArray(afterMarketData) &&
      afterMarketData.length > 0
    ) {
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
      historicalPoints.forEach((point) => {
        const pointDateKey = format(point.time, 'yyyy-MM-dd');
        const amData = afterMarketMap.get(pointDateKey);

        if (amData) {
          // Update with after-market data
          const amTime = new Date(amData.date);
          amTime.setHours(23, 59, 59, 999); // End of day

          point.time = amTime;
          point.price = amData.off_market_price;
          (point as any).isAfterMarket = true;
          (point as any).afterMarketVolume = amData.off_market_volume;
          afterMarketMap.delete(pointDateKey);
        }
      });

      // Second pass: Append remaining
      if (afterMarketMap.size > 0) {
        const lastHistTime =
          historicalPoints.length > 0
            ? historicalPoints[historicalPoints.length - 1].time.getTime()
            : 0;

        afterMarketMap.forEach((amData, dateKey) => {
          const amTime = new Date(amData.date);
          amTime.setHours(23, 59, 59, 999);
          const amTimestamp = amTime.getTime();

          if (amTimestamp > lastHistTime) {
            historicalPoints.push({
              time: amTime,
              price: amData.off_market_price,
              isAfterMarket: true,
              afterMarketVolume: amData.off_market_volume,
            } as any);
          }
        });
      }
    }

    return historicalPoints;
  }, [
    dbPriceHistory,
    historicalEod,
    startDateIso,
    isToday,
    effectiveMeta,
    realtimeBySymbol,
    afterMarketData,
  ]);

  const eventMarkers = useMemo(() => {
    const startTs = new Date(startDateIso).getTime();

    // 1. Filter and sort raw events
    const rawEvents = events
      .filter((e) => e.event_time)
      .map((e) => ({
        time: new Date(e.event_time as string),
        label: e.event_description || 'Event',
        description: e.event_description || '',
        source: e.event_source,
      }))
      .filter((e) => e.time.getTime() >= startTs)
      .sort((a, b) => a.time.getTime() - b.time.getTime());

    // 2. Group events by timestamp (or very close timestamp)
    const grouped: {
      time: Date;
      label: string;
      description: string;
      source?: string;
      count: number;
      events: typeof rawEvents;
    }[] = [];

    rawEvents.forEach((ev) => {
      const lastGroup = grouped[grouped.length - 1];
      // Check if same time (within 1 min to be safe, but exact string match from API implies exact match)
      if (
        lastGroup &&
        Math.abs(lastGroup.time.getTime() - ev.time.getTime()) < 60 * 1000
      ) {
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
          source: ev.source,
          count: 1,
          events: [ev],
        });
      }
    });

    return grouped;
  }, [events, startDateIso]);

  const onChartClick = (params: any) => {
    if (params.componentType === 'series' && params.seriesName === 'Events') {
      const data = params.data;
      if (data && data.source) {
        window.open(data.source, '_blank', 'noopener,noreferrer');
      } else if (data && data.events && data.events.length > 0) {
        // If grouped and clicked, try opening the first one or handle appropriately
        // For now, we open the first one if the group specifically doesn't have a single source set
        const firstSource = data.events[0].source;
        if (firstSource)
          window.open(firstSource, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const chartOptions: EChartsOption = useMemo(() => {
    if (pricePoints.length === 0) return {};
    const minPrice = Math.min(...pricePoints.map((p) => p.price));
    const maxPrice = Math.max(...pricePoints.map((p) => p.price));
    const priceDecimals = getPriceDecimalsForRange(minPrice, maxPrice);
    const priceAxisScale = getPriceAxisScale(minPrice, maxPrice, 8);
    const startTime = new Date(startDateIso).getTime();

    return {
      backgroundColor: 'transparent',
      animation: true,
      grid: {
        top: 20,
        right: 20,
        bottom: 30,
        left: 50,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: themeColors.white,
            width: 1,
            type: 'solid',
            opacity: 0.3,
          },
        },
        backgroundColor: themeColors.black,
        borderColor: alpha(themeColors.white, 0.1),
        textStyle: { color: themeColors.white },
        confine: true,
        appendToBody: true,
        enterable: true, // Allow mouse to enter tooltip
        hideDelay: 800, // Give user more time to move cursor into tooltip
        extraCssText:
          'box-shadow: 0 4px 12px rgba(0,0,0,0.5); border-radius: 8px; backdrop-filter: blur(4px); max-width: 320px; white-space: normal; z-index: 9999; pointer-events: auto;',
        formatter: (params: any) => {
          if (!Array.isArray(params)) return '';
          const date = new Date(params[0].axisValue);
          const dateFormat = isToday ? 'MMM dd, HH:mm' : 'MMM dd, yyyy';
          const dateStr = format(date, dateFormat);

          // Find the corresponding data point to check if it's after-market
          const dataPoint = pricePoints.find(
            (p) => p.time.getTime() === date.getTime()
          );
          const isAM = (dataPoint as any)?.isAfterMarket;

          let html = `<div style="font-weight:bold;margin-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:3px;">${dateStr}${
            isAM
              ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
              : ''
          }</div>`;

          params.forEach((p) => {
            if (p.seriesName === 'Price') {
              const val = p.value[1];
              html += `<div>Price: ${formatCurrency(
                Number(val),
                priceDecimals,
                effectiveMeta?.local_currency
              )}</div>`;
            } else if (p.seriesName === 'Events') {
              const data = p.data as any;
              // Add a distinct header for events
              html += `<div style="margin-top:5px;border-top:1px solid rgba(255,255,255,0.1);padding-top:2px;font-style:italic;color:${ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR}">Events:</div>`;

              if (data.events && data.events.length > 0) {
                data.events.forEach((e: any) => {
                  html += `<div style="margin-top:4px;color:#ddd;font-size:11px;">
                    <div style="font-weight:600;margin-bottom:1px;">• ${
                      e.label
                    }</div>
                    ${
                      e.source
                        ? `<a href="${e.source}" target="_blank" style="color:${ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR};text-decoration:underline;cursor:pointer;">Read Source</a>`
                        : ''
                    }
                  </div>`;
                });
              } else {
                html += `<div style="margin-top:4px;color:#ddd;font-size:11px;">
                  <div>• ${data.label}</div>
                  ${
                    data.source
                      ? `<a href="${data.source}" target="_blank" style="color:${ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR};text-decoration:underline;cursor:pointer;">Read Source</a>`
                      : ''
                  }
                </div>`;
              }

              // Note about clicking the dot
              html += `<div style="margin-top:6px;font-size:10px;color:#aaa;font-style:italic;">(Click dot to open source)</div>`;
            }
          });
          return html;
        },
      },
      xAxis: {
        type: 'time',
        boundaryGap: ['0%', '0%'],
        min: isToday ? new Date().setHours(8, 30, 0, 0) : startTime,
        axisLabel: {
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          formatter: (value: number) => {
            const date = new Date(value);
            return isToday ? format(date, 'HH:mm') : format(date, 'MMM dd');
          },
          hideOverlap: true,
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
            type: 'dashed',
          },
        },
      },
      yAxis: {
        type: 'value',
        min: priceAxisScale.min,
        max: priceAxisScale.max,
        interval: priceAxisScale.interval,
        splitLine: {
          show: true,
          lineStyle: {
            color: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
            type: 'dashed',
          },
        },
        axisLabel: {
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          formatter: (v: number) =>
            formatCurrency(v, priceDecimals, effectiveMeta?.local_currency),
        },
      },
      series: [
        {
          name: 'Price',
          type: 'line',
          showSymbol: false,
          smooth: true,
          lineStyle: {
            color: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
            width: 2,
          },
          data: pricePoints.map((p) => [p.time.getTime(), p.price]),
          z: 1,
        },
        {
          name: 'Events',
          type: 'scatter',
          symbolSize: 12,
          itemStyle: {
            color: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
            opacity: 0.9,
            // Add a border or slightly different style on hover to indicate interactiveness?
            borderColor: '#fff',
            borderWidth: 1,
          },
          emphasis: {
            scale: 1.5,
            itemStyle: {
              borderColor: themeColors.white,
              borderWidth: 2,
              shadowBlur: 10,
              shadowColor: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
            },
          },
          data: eventMarkers.map((group) => {
            // Align marker explicitly to nearest price's TIME to ensure it sits ON the line vertex
            let nearest = pricePoints.find((p) =>
              isSameDay(p.time, group.time)
            );

            if (!nearest) {
              // Fallback: find the point with the minimum absolute time difference
              nearest = pricePoints.reduce((prev, curr) => {
                const prevDiff = Math.abs(
                  prev.time.getTime() - group.time.getTime()
                );
                const currDiff = Math.abs(
                  curr.time.getTime() - group.time.getTime()
                );
                return currDiff < prevDiff ? curr : prev;
              });
            }

            const xVal = nearest
              ? nearest.time.getTime()
              : group.time.getTime();
            const yVal = nearest ? nearest.price : 0;

            return {
              value: [xVal, yVal],
              label: group.label,
              description: group.description,
              count: group.count,
              events: group.events,
              source: group.source,
            };
          }),
          z: 10,
          cursor: 'pointer', // Show pointer cursor for events
        },
      ] as EChartsOption['series'],
    };
  }, [
    pricePoints,
    eventMarkers,
    startDateIso,
    isToday,
    effectiveMeta?.local_currency,
  ]);

  return (
    <Box sx={styles.chartContainer}>
      <Box sx={styles.chartWrapper}>
        {(isToday ? realtimeLoading : (eodLoading || dbPriceLoading)) || eventsLoading ? (
          <Box
            sx={{ color: 'text.secondary', textAlign: 'center', width: '100%' }}
          >
            Loading chart...
          </Box>
        ) : (isToday ? realtimeError : eodError) || eventsError ? (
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
          <ReactECharts
            option={chartOptions}
            style={{ height: '100%', width: '100%' }}
            notMerge
            lazyUpdate
            onEvents={{
              click: onChartClick,
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export default CasualityChart;
