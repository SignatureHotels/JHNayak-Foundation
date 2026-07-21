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
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { subDays, startOfDay, format, isSameDay, parseISO } from 'date-fns';
import { Timeframe } from '../../utils/historical-price-transform';

import { transformRealtimeToChart } from '../../utils/price-chart-transforms';
import { formatCurrency } from '../../../../utils/formater/formatCurrency';
import {
  buildNextMinutePricePointTime,
  buildSessionCloseTime,
  buildTodayBaselinePoint,
  getLatestRealtimeRecord,
  getTodayEodCloseForDateKey,
  hasRealtimeRowsForDate,
  intradayCloseDiffersFromEod,
  mergeLatestRealtimePoint,
  resolveChartSessionDateKey,
} from '../../utils/chart-price-helpers';
import type { StockChartMetadata } from '../../../../api/insights/insights';
import { normalizeTickerForInsights } from '../../../../utils/normalizeTickerForInsights';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import {
  INTRADAY_LIVE_REFETCH_MS,
  buildSessionOpenDate,
} from '../../../portfolio/utils/equityMarketSession';
import {
  getPriceAxisScale,
  getPriceDecimalsForRange,
} from '../../utils/price-formatting';
import {
  insightsTimeframeLookbackDays,
  shouldFetchDbPriceHistory,
} from '../../../../utils/priceHistoryRetention';
import type { StocksPriceDataHistory } from '@ef-workspace/shared-utility';

interface CasualityChartProps {
  stockId: number;
  ticker?: string;
  stockData?: unknown;
  globalTimeframe: Timeframe;
}

type PricePoint = {
  time: Date;
  price: number;
  isAfterMarket?: boolean;
};

type EventMarker = {
  time: Date;
  label: string;
  description: string;
  source?: string;
};

type EventMarkerGroup = EventMarker & {
  count: number;
  events: EventMarker[];
};

type ChartClickParam = {
  componentType?: string;
  seriesName?: string;
  data?: EventMarkerGroup;
};

type TooltipParam = {
  axisValue?: number | string;
  data?: EventMarkerGroup;
  seriesName?: string;
  value?: unknown;
};

const parseDbPriceHistoryPoint = (row: StocksPriceDataHistory) => {
  const rawDate = row.price_date || row.captured_at;
  if (!rawDate) return null;
  const priceRaw = row.price_local_curr ?? row.closing_price_local_curr;
  const price =
    typeof priceRaw === 'number'
      ? priceRaw
      : typeof priceRaw === 'string'
      ? parseFloat(priceRaw)
      : null;
  if (price == null || !Number.isFinite(price)) return null;
  return { time: startOfDay(new Date(rawDate)), price };
};

const mergeDbPricePointsOntoEod = (
  eodPoints: PricePoint[],
  dbRows: StocksPriceDataHistory[]
) => {
  const dbPoints = dbRows
    .map(parseDbPriceHistoryPoint)
    .filter((point): point is PricePoint => Boolean(point));

  if (!eodPoints.length || !dbPoints.length) {
    return eodPoints.length ? eodPoints : dbPoints;
  }

  return eodPoints.map((eodPoint) => {
    const eodDate = format(eodPoint.time, 'yyyy-MM-dd');
    const dbMatch = dbPoints.find(
      (dbPoint) => format(dbPoint.time, 'yyyy-MM-dd') === eodDate
    );
    return dbMatch ? { ...eodPoint, price: dbMatch.price } : eodPoint;
  });
};

const CasualityChart = ({
  stockId,
  ticker,
  globalTimeframe,
}: CasualityChartProps) => {
  const styles = useCasualityChartStyles();

  const startDateIso = useMemo(() => {
    let days = 90;
    if (globalTimeframe === 'today') days = 14;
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
  const mainSymbolList = useMemo(() => {
    return [effectiveMeta?.stock_ticker || fallbackStockTicker].filter(Boolean);
  }, [effectiveMeta?.stock_ticker, fallbackStockTicker]);

  const {
    displayPrice: resolvedDisplayPrice,
    hasLiveIntraday: hasResolvedLiveIntraday,
    pollIntraday,
    sessionClose,
    sessionOpen,
    tradingDateKey,
    intradayLoading,
  } = useResolvedStockPriceDisplay(stockId, ticker);

  const {
    data: realtimeBySymbol,
    isLoading: realtimeLoading,
    isError: realtimeError,
  } = useRealtimePrices(mainSymbolList, !!ticker && mainSymbolList.length > 0, {
    refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
    refetchIntervalInBackground: false,
  });

  const eodDaysToFetch = useMemo((): number | undefined => {
    if (isToday) return 14;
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
    mainSymbolList,
    eodDaysToFetch,
    !!ticker && mainSymbolList.length > 0
  );

  const fetchDbPriceHistory = shouldFetchDbPriceHistory(
    insightsTimeframeLookbackDays(
      globalTimeframe === 'today' ? 'today' : globalTimeframe
    )
  );

  const { data: dbPriceHistory = [], isLoading: dbPriceLoading } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: startDateIso },
      !!stockId && fetchDbPriceHistory
    );

  const {
    data: events = [],
    isLoading: eventsLoading,
    isError: eventsError,
  } = useStocksEvents(stockId, !!stockId);

  const chartSessionDateKey = useMemo(
    () =>
      resolveChartSessionDateKey({
        realtimeBySymbol,
        eodBySymbol: historicalEod,
        symbol: effectiveMeta?.stock_ticker,
        tradingDateKey,
      }),
    [
      realtimeBySymbol,
      historicalEod,
      effectiveMeta?.stock_ticker,
      tradingDateKey,
    ]
  );

  const pricePoints = useMemo<PricePoint[]>(() => {
    const applyResolvedTailPrice = (points: PricePoint[]) => {
      const resolvedPrice =
        typeof resolvedDisplayPrice === 'number'
          ? resolvedDisplayPrice
          : Number(resolvedDisplayPrice);
      if (
        !Number.isFinite(resolvedPrice) ||
        resolvedPrice <= 0 ||
        points.length === 0
      ) {
        return points;
      }

      const lastIndex = points.length - 1;
      return points.map((point, index) =>
        index === lastIndex ? { ...point, price: resolvedPrice } : point
      );
    };

    if (isToday) {
      if (!effectiveMeta || !realtimeBySymbol) return [];
      if (!chartSessionDateKey) return [];

      // transformRealtimeToChart returns PriceChartPoint[]
      // We map it to { time, price } to match existing local structure
      const filteredRealtimeBySymbol = Object.fromEntries(
        Object.entries(realtimeBySymbol).map(([symbol, records]) => [
          symbol,
          Array.isArray(records)
            ? records.filter((record) =>
                String(record.date || '').startsWith(chartSessionDateKey)
              )
            : records,
        ])
      ) as typeof realtimeBySymbol;

      const realPoints = transformRealtimeToChart(
        filteredRealtimeBySymbol,
        effectiveMeta,
        0
      ); // 0 = no limit

      const sessionStart = new Date(`${chartSessionDateKey}T00:00:00`);
      const marketOpen = buildSessionOpenDate(chartSessionDateKey, sessionOpen);
      const filteredRealPoints = realPoints.filter(
        (p) => format(p.time, 'yyyy-MM-dd') === chartSessionDateKey
      );

      const baselinePriceFromDb = dbPriceHistory
        .map((row) => {
          const rawDate = row.price_date || row.captured_at;
          const rawPrice = row.price_local_curr ?? row.closing_price_local_curr;
          if (!rawDate || rawPrice == null) return null;
          const date = new Date(rawDate);
          if (Number.isNaN(date.getTime()) || date >= sessionStart) return null;
          const price =
            typeof rawPrice === 'number'
              ? rawPrice
              : parseFloat(String(rawPrice));
          if (!Number.isFinite(price)) return null;
          return { time: date, price };
        })
        .filter((item): item is { time: Date; price: number } => !!item)
        .sort((a, b) => b.time.getTime() - a.time.getTime())[0]?.price;

      const baselinePriceFromEod = effectiveMeta.stock_ticker
        ? [...(historicalEod[effectiveMeta.stock_ticker] ?? [])]
            .map((row) => {
              if (!row.date || row.close == null) return null;
              const date = startOfDay(parseISO(row.date));
              if (Number.isNaN(date.getTime()) || date >= sessionStart) {
                return null;
              }
              const price =
                typeof row.close === 'number'
                  ? row.close
                  : typeof row.close === 'string'
                  ? parseFloat(row.close)
                  : NaN;
              if (!Number.isFinite(price)) return null;
              return { time: date, price };
            })
            .filter((item): item is { time: Date; price: number } => !!item)
            .sort((a, b) => b.time.getTime() - a.time.getTime())[0]?.price
        : undefined;

      const baselinePrice = baselinePriceFromDb ?? baselinePriceFromEod;

      const baselinePoints = baselinePrice
        ? [
            buildTodayBaselinePoint<PricePoint>('price', baselinePrice, {
              time: marketOpen,
            }),
          ]
        : [];

      const livePoints = filteredRealPoints
        .filter((p) => typeof p.stock === 'number')
        .map((p) => ({
          time: p.time,
          price: p.stock as number,
        }))
        .sort((a, b) => a.time.getTime() - b.time.getTime());

      const todayEodClose = getTodayEodCloseForDateKey(
        effectiveMeta.stock_ticker
          ? historicalEod[effectiveMeta.stock_ticker]
          : undefined,
        chartSessionDateKey
      );
      const latestIntradayRecord = getLatestRealtimeRecord(
        realtimeBySymbol,
        effectiveMeta.stock_ticker
      );

      let pointsWithEodClose = [...baselinePoints, ...livePoints];

      if (
        !pollIntraday &&
        todayEodClose !== undefined &&
        intradayCloseDiffersFromEod(latestIntradayRecord?.close, todayEodClose)
      ) {
        const closeTime = buildSessionCloseTime(
          chartSessionDateKey,
          ...sessionClose
        );
        const lastLivePoint = livePoints[livePoints.length - 1];
        if (
          !lastLivePoint ||
          closeTime.getTime() > lastLivePoint.time.getTime()
        ) {
          pointsWithEodClose = [
            ...baselinePoints,
            ...livePoints,
            { time: closeTime, price: todayEodClose },
          ];
        }
      } else if (!hasResolvedLiveIntraday) {
        const todayClosePoint = (() => {
          const closeTime = buildNextMinutePricePointTime(
            livePoints[livePoints.length - 1]?.time,
            sessionStart
          );
          if (todayEodClose === undefined) return undefined;
          return { time: closeTime, price: todayEodClose };
        })();

        if (todayClosePoint) {
          const lastPoint = livePoints[livePoints.length - 1];
          if (
            !lastPoint ||
            todayClosePoint.time.getTime() > lastPoint.time.getTime()
          ) {
            pointsWithEodClose = [
              ...baselinePoints,
              ...livePoints,
              todayClosePoint,
            ];
          }
        }
      }

      return applyResolvedTailPrice(pointsWithEodClose);
    }

    const startObj = new Date(startDateIso);
    const historicalPointsFromEod = effectiveMeta?.stock_ticker
      ? (historicalEod[effectiveMeta.stock_ticker] ?? [])
          .map((row) => {
            if (!row || typeof row.date !== 'string') return null;
            const day = startOfDay(parseISO(row.date));
            if (Number.isNaN(day.getTime())) return null;
            const price =
              typeof row.close === 'number'
                ? row.close
                : typeof row.close === 'string'
                ? parseFloat(row.close)
                : null;
            if (price == null || !Number.isFinite(price)) return null;
            return {
              time: day,
              price: price,
            };
          })
          .filter((p): p is { time: Date; price: number } => !!p)
      : [];

    const historicalPoints = mergeDbPricePointsOntoEod(
      historicalPointsFromEod,
      dbPriceHistory
    )
      .filter((p) => !Number.isNaN(p.time.getTime()) && p.time >= startObj)
      .sort((a, b) => a.time.getTime() - b.time.getTime());

    // Use EOD/DB as the spine, with latest 1-minute data merged at the right edge when available.
    if (hasResolvedLiveIntraday && effectiveMeta && realtimeBySymbol) {
      const latestRecord = getLatestRealtimeRecord(
        realtimeBySymbol,
        effectiveMeta.stock_ticker
      );

      if (latestRecord) {
        const mergedHistoricalPoints = mergeLatestRealtimePoint(
          historicalPoints,
          latestRecord,
          'price'
        );

        historicalPoints.length = 0;
        historicalPoints.push(...mergedHistoricalPoints);
      }
    }

    const shouldApplyResolvedHistoricalTail =
      hasResolvedLiveIntraday ||
      hasRealtimeRowsForDate(realtimeBySymbol, effectiveMeta?.stock_ticker);

    return shouldApplyResolvedHistoricalTail
      ? applyResolvedTailPrice(historicalPoints)
      : historicalPoints;
  }, [
    dbPriceHistory,
    historicalEod,
    startDateIso,
    isToday,
    effectiveMeta,
    realtimeBySymbol,
    resolvedDisplayPrice,
    hasResolvedLiveIntraday,
    sessionClose,
    sessionOpen,
    chartSessionDateKey,
    tradingDateKey,
    pollIntraday,
  ]);

  const eventMarkers = useMemo(() => {
    const eventWindowStart =
      isToday && pricePoints[0]?.time
        ? startOfDay(pricePoints[0].time)
        : isToday
        ? startOfDay(new Date())
        : new Date(startDateIso);
    const startTs = eventWindowStart.getTime();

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
    const grouped: EventMarkerGroup[] = [];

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
  }, [events, startDateIso, isToday, pricePoints]);

  const onChartClick = (params: ChartClickParam) => {
    if (params.componentType === 'series' && params.seriesName === 'Events') {
      const data = params.data;
      if (data && data.source) {
        window.open(data.source, '_blank', 'noopener,noreferrer');
      } else if (data && data.events && data.events.length > 0) {
        // If grouped and clicked, try opening the first one or handle appropriately
        // For now, we open the first one if the group specifically doesn't have a single source set
        const firstSource = data.events[0]?.source;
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
    const sessionStartTime = (() => {
      if (!isToday) return startTime;
      const firstPointTime = pricePoints[0]?.time;
      if (!firstPointTime) return startTime;
      const dateKey = format(firstPointTime, 'yyyy-MM-dd');
      return buildSessionOpenDate(dateKey, sessionOpen).getTime();
    })();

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
        formatter: (params: unknown) => {
          if (!Array.isArray(params)) return '';
          const tooltipParams = params as TooltipParam[];
          const date = new Date(tooltipParams[0].axisValue ?? '');
          const dateFormat = isToday ? 'MMM dd, HH:mm' : 'MMM dd, yyyy';
          const dateStr = format(date, dateFormat);

          // Find the corresponding data point to check if it's after-market
          const dataPoint = pricePoints.find(
            (p) => p.time.getTime() === date.getTime()
          );
          const isAM = dataPoint?.isAfterMarket;

          let html = `<div style="font-weight:bold;margin-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:3px;">${dateStr}${
            isAM
              ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
              : ''
          }</div>`;

          tooltipParams.forEach((p) => {
            if (p.seriesName === 'Price') {
              const val = Array.isArray(p.value) ? p.value[1] : p.value;
              html += `<div>Price: ${formatCurrency(
                Number(val),
                priceDecimals,
                effectiveMeta?.local_currency
              )}</div>`;
            } else if (p.seriesName === 'Events') {
              const data = p.data;
              // Add a distinct header for events
              html += `<div style="margin-top:5px;border-top:1px solid rgba(255,255,255,0.1);padding-top:2px;font-style:italic;color:${ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR}">Events:</div>`;

              if (data?.events && data.events.length > 0) {
                data.events.forEach((e) => {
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
                  <div>• ${data?.label ?? 'Event'}</div>
                  ${
                    data?.source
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
        min: sessionStartTime,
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
            const nearest = isToday
              ? pricePoints.reduce((prev, curr) => {
                  const prevDiff = Math.abs(
                    prev.time.getTime() - group.time.getTime()
                  );
                  const currDiff = Math.abs(
                    curr.time.getTime() - group.time.getTime()
                  );
                  return currDiff < prevDiff ? curr : prev;
                })
              : pricePoints.find((p) => isSameDay(p.time, group.time)) ??
                pricePoints.reduce((prev, curr) => {
                  const prevDiff = Math.abs(
                    prev.time.getTime() - group.time.getTime()
                  );
                  const currDiff = Math.abs(
                    curr.time.getTime() - group.time.getTime()
                  );
                  return currDiff < prevDiff ? curr : prev;
                });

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
    sessionOpen,
  ]);

  return (
    <Box sx={styles.chartContainer}>
      <Box sx={styles.chartWrapper}>
        {(isToday
          ? intradayLoading || realtimeLoading
          : eodLoading || dbPriceLoading) || eventsLoading ? (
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
