import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { format } from 'date-fns';
import { ChartConfig, ChartLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import { formatPercentageFromDecimal } from '../../../../utils';
import { SectionHeader } from '../../../../components/section-header';
import { VolatilityChartHeader, VolatilityChartLegend } from './';
import { useVolatilityOverviewChartStyles } from './VolatilityOverviewChart.styles';
import { subDays, startOfDay } from 'date-fns';
import { formatCurrency } from '../../../../utils/formater/formatCurrency';
import {
  buildVolatilityChartPoints,
  eodRowsToPriceHistoryForVolChart,
  type VolatilityChartPoint,
} from '../../utils/volatility-chart-transforms';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import {
  buildNextMinutePricePointTime,
  buildTodayBaselinePoint,
  getLatestRealtimeRecord,
  getTodayEodCloseForDateKey,
  hasRealtimeRowsForDate,
  intradayCloseDiffersFromEod,
  mergeLatestRealtimePoint,
  mergeTodayEodClosePoint,
  resolveChartSessionDateKey,
} from '../../utils/chart-price-helpers';
import {
  INTRADAY_LIVE_REFETCH_MS,
  buildSessionOpenDate,
} from '../../../portfolio/utils/equityMarketSession';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { Timeframe } from '../../utils/historical-price-transform';

import { useStocksPriceVolatility } from '../../../../api-hooks/insights/useStocksPriceVolatility';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import {
  transformRealtimeToChart,
  type PriceChartPoint,
} from '../../utils/price-chart-transforms';
import type { StockChartMetadata } from '../../../../api/insights/insights';
import { normalizeTickerForInsights } from '../../../../utils/normalizeTickerForInsights';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import {
  getPriceAxisScale,
  getPriceDecimalsForRange,
} from '../../utils/price-formatting';
import {
  insightsTimeframeLookbackDays,
  shouldFetchDbPriceHistory,
} from '../../../../utils/priceHistoryRetention';
import type { StocksPriceDataHistory } from '@ef-workspace/shared-utility';

interface VolatilityOverviewChartProps {
  stockId: number;
  ticker?: string;
  stockData?: unknown;
  globalTimeframe: Timeframe;
}

const CHART_STYLE = { width: '100%', height: '100%' };

type RealtimePricePoint = {
  time: Date;
  stock?: number | null;
};

const mergeDbPriceHistoryOntoEod = (
  eodRows: StocksPriceDataHistory[],
  dbRows: StocksPriceDataHistory[]
) => {
  if (!eodRows.length || !dbRows.length) {
    return eodRows.length ? eodRows : dbRows;
  }

  return eodRows.map((eodRow) => {
    const eodDate = eodRow.price_date || eodRow.captured_at;
    const dbMatch = dbRows.find((dbRow) => {
      const dbDate = dbRow.price_date || dbRow.captured_at;
      return Boolean(dbDate && eodDate && dbDate.startsWith(eodDate));
    });

    if (!dbMatch) return eodRow;

    const dbPrice =
      dbMatch.price_local_curr ?? dbMatch.closing_price_local_curr;
    if (dbPrice == null) return eodRow;

    return {
      ...eodRow,
      price_local_curr: dbPrice,
      closing_price_local_curr: dbPrice,
      volume: dbMatch.volume ?? eodRow.volume,
    };
  });
};

const VolatilityOverviewChart = ({
  stockId,
  ticker,
  globalTimeframe,
}: VolatilityOverviewChartProps) => {
  const styles = useVolatilityOverviewChartStyles();

  // State for manually selected volatility period
  const [selectedPeriod, setSelectedPeriod] = useState<'30D' | '60D' | '90D'>(
    '30D'
  );

  // Map selected period string to chart data key
  const activeVolKey = useMemo(() => {
    switch (selectedPeriod) {
      case '30D':
        return 'volatility30Days';
      case '60D':
        return 'volatility60Days';
      default:
        return 'volatility90Days';
    }
  }, [selectedPeriod]);

  // Pass active period to data transform logic
  const activePeriod = selectedPeriod;

  // Metadata for symbol (optional ticker-based)
  const isToday = globalTimeframe === 'today';
  const { data: chartMeta } = useStockChartMetadata(
    ticker || '',
    !!ticker && true
  ); // Always fetch meta as we might need it for local currency or realtime

  const fallbackStockTicker = useMemo(
    () => normalizeTickerForInsights(ticker),
    [ticker]
  );

  const effectiveMeta = useMemo<StockChartMetadata | null>(() => {
    if (chartMeta) return chartMeta;
    if (!fallbackStockTicker) return null;
    return {
      stock_ticker: fallbackStockTicker,
      peer_ticker: '',
      benchmark_ticker: '',
      forex_pairs: [],
      local_currency: 'USD',
      target_currency: 'USD',
    };
  }, [chartMeta, fallbackStockTicker]);

  const localCurrency =
    chartMeta?.local_currency || effectiveMeta?.local_currency;

  // Instrument price volatility (use instrumentId = stockId unless specified)
  const {
    data: stocksVol = [],
    isLoading: isLoadingInstVol,
    isError: isErrorInstVol,
  } = useStocksPriceVolatility(stockId, undefined, true);

  // RSI Data
  const { data: rsiData } = useTechnicalIndicatorRSI(
    effectiveMeta?.stock_ticker || ticker || '',
    '1min',
    14,
    !!ticker && !!effectiveMeta?.stock_ticker
  );

  // Realtime Prices (fetch always to append latest point to historical)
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

  const { data: realtimeBySymbol, isLoading: realtimeLoading } =
    useRealtimePrices(mainSymbolList, !!ticker && mainSymbolList.length > 0, {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    });

  const latestRSI = useMemo(() => {
    if (!rsiData || rsiData.length === 0) return undefined;
    return rsiData[0].rsi;
  }, [rsiData]);

  const filteredStocksVol = useMemo(() => {
    if (!stocksVol?.length) return [];
    if (!localCurrency) return stocksVol;
    const norm = (c: string) => {
      const x = c.trim().toLowerCase();
      // LSE rows often use GBX in DB; chart metadata uses GBP for display
      if (x === 'gbx') return 'gbp';
      return x;
    };
    const filtered = stocksVol.filter(
      (v) => !v.local_currency || norm(v.local_currency) === norm(localCurrency)
    );
    // If nothing matches (data quirk), still show volatility rows for this stock
    return filtered.length > 0 ? filtered : stocksVol;
  }, [stocksVol, localCurrency]);

  // Derive startDate for price history based on global timeframe directly
  const historyStartDate = useMemo(() => {
    const today = startOfDay(new Date());
    let days = 30;

    switch (globalTimeframe) {
      case 'today':
        days = 1;
        break;
      case '1w':
        days = 7;
        break;
      case '1m':
        days = 30;
        break;
      case '2m':
        days = 60;
        break;
      case '6m':
        days = 180;
        break;
      case '1y':
        days = 365;
        break;
      case '5y':
        days = 1825;
        break;
      case '10y':
        days = 3650;
        break;
      default:
        days = 180;
    }

    const candidate = subDays(today, days);
    return Number.isNaN(candidate.getTime()) ? today : candidate;
  }, [globalTimeframe]);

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
    return map[globalTimeframe] ?? 185;
  }, [isToday, globalTimeframe]);

  const {
    data: historicalEod = {},
    isLoading: isLoadingEod,
    isError: isErrorEod,
  } = useHistoricalPriceEod(
    mainSymbolList,
    eodDaysToFetch,
    mainSymbolList.length > 0
  );

  const historyStartDateIso = useMemo(
    () => historyStartDate.toISOString(),
    [historyStartDate]
  );

  const fetchDbPriceHistory = shouldFetchDbPriceHistory(
    isToday ? 1 : insightsTimeframeLookbackDays(globalTimeframe)
  );

  const { data: dbPriceHistory = [], isLoading: isLoadingDbPrice } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: historyStartDateIso },
      !!stockId && fetchDbPriceHistory
    );

  const eodStockPriceHistory = useMemo(
    () =>
      eodRowsToPriceHistoryForVolChart(
        effectiveMeta?.stock_ticker
          ? historicalEod[effectiveMeta.stock_ticker]
          : undefined
      ),
    [effectiveMeta?.stock_ticker, historicalEod]
  );

  const priceHistory = useMemo(
    () => mergeDbPriceHistoryOntoEod(eodStockPriceHistory, dbPriceHistory),
    [dbPriceHistory, eodStockPriceHistory]
  );

  const instrumentVolForChart: {
    calc_date?: string;
    period?: string;
    volatility?: number | null | undefined;
    stock_id?: number;
    local_currency?: string;
  }[] = useMemo(() => {
    // We do NOT filter volatility here by date strictly,
    // we let buildVolatilityChartPoints handle merging.
    // But for efficiency we can keep it.
    // IMPORTANT: The chart should show data from historyStartDate.
    const windowStart = historyStartDate;
    return filteredStocksVol
      .filter((v) => {
        if (!v.calc_date) return false;
        const d = new Date(v.calc_date);
        return !Number.isNaN(d.getTime()) && d >= windowStart;
      })
      .map((v) => {
        let vol: number | undefined;
        if (typeof v.volatility === 'number') {
          vol = v.volatility;
        } else if (v.volatility != null) {
          const parsed = parseFloat(String(v.volatility));
          vol = Number.isFinite(parsed) ? parsed : undefined;
        }
        return {
          calc_date: v.calc_date,
          period: v.period,
          volatility: vol ?? null,
          stock_id: undefined,
          local_currency: undefined,
        };
      });
  }, [filteredStocksVol, historyStartDate]);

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

  // Build chart points combining price history and selected instrument vol period
  // Build chart points combining price history and selected instrument vol period
  const chartData = useMemo(() => {
    const applyResolvedTailPrice = <T extends { price?: number | null }>(
      points: T[]
    ) => {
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
      if (!realtimeBySymbol || !effectiveMeta?.stock_ticker) return [];
      if (!chartSessionDateKey) return [];

      // Transform realtime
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
      );

      const sessionStart = new Date(`${chartSessionDateKey}T00:00:00`);
      const marketOpen = buildSessionOpenDate(chartSessionDateKey, sessionOpen);
      const filteredRealPoints = realPoints.filter(
        (p) => format(p.time, 'yyyy-MM-dd') === chartSessionDateKey
      );

      const todayBaselinePoint = (() => {
        const baselineRows =
          Array.isArray(dbPriceHistory) && dbPriceHistory.length > 0
            ? dbPriceHistory
            : eodStockPriceHistory;

        if (!baselineRows.length) return undefined;

        const baseline = baselineRows
          .map((row) => {
            const rawDate = row.price_date || row.captured_at;
            const rawPrice =
              row.price_local_curr ?? row.closing_price_local_curr;
            if (!rawDate || rawPrice == null) return null;
            const date = new Date(rawDate);
            if (Number.isNaN(date.getTime()) || date >= sessionStart)
              return null;
            const price =
              typeof rawPrice === 'number'
                ? rawPrice
                : parseFloat(String(rawPrice));
            if (!Number.isFinite(price)) return null;
            return { time: date, price };
          })
          .filter((item): item is { time: Date; price: number } => !!item)
          .sort((a, b) => b.time.getTime() - a.time.getTime())[0];

        return baseline
          ? buildTodayBaselinePoint<RealtimePricePoint>(
              'stock',
              baseline.price,
              {
                time: marketOpen,
              }
            )
          : undefined;
      })();

      let pointsWithBaseline: RealtimePricePoint[] = todayBaselinePoint
        ? [todayBaselinePoint, ...filteredRealPoints]
        : filteredRealPoints;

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

      if (
        !pollIntraday &&
        todayEodClose !== undefined &&
        intradayCloseDiffersFromEod(latestIntradayRecord?.close, todayEodClose)
      ) {
        pointsWithBaseline = mergeTodayEodClosePoint(
          pointsWithBaseline as PriceChartPoint[],
          todayEodClose,
          chartSessionDateKey,
          sessionClose
        ) as RealtimePricePoint[];
      } else if (!hasResolvedLiveIntraday && todayEodClose !== undefined) {
        const latestIntradayTime = filteredRealPoints
          .filter((point) => typeof point.stock === 'number')
          .sort((a, b) => a.time.getTime() - b.time.getTime())
          .pop()?.time;
        const closeTime = buildNextMinutePricePointTime(
          latestIntradayTime,
          sessionStart
        );
        const todayClosePoint = buildTodayBaselinePoint<RealtimePricePoint>(
          'stock',
          todayEodClose,
          { time: closeTime }
        );
        const lastPoint = pointsWithBaseline[pointsWithBaseline.length - 1];
        if (
          !lastPoint ||
          todayClosePoint.time.getTime() > lastPoint.time.getTime()
        ) {
          pointsWithBaseline = [...pointsWithBaseline, todayClosePoint];
        }
      }

      const pointsWithEodClose = pointsWithBaseline;

      // Find latest volatility value to project
      let latestVol: number | null = null;
      if (filteredStocksVol && filteredStocksVol.length > 0) {
        // Assuming sorted or find latest
        // The API usually returns sorted desc or we can sort
        const sortedVol = [...filteredStocksVol].sort((a, b) => {
          const dA = a.calc_date ? new Date(a.calc_date).getTime() : 0;
          const dB = b.calc_date ? new Date(b.calc_date).getTime() : 0;
          return dB - dA;
        });
        const latest = sortedVol[0];
        if (latest && latest.volatility != null) {
          latestVol =
            typeof latest.volatility === 'number'
              ? latest.volatility
              : parseFloat(String(latest.volatility));
        }
      }

      const latestStockRealtimeTime = effectiveMeta.stock_ticker
        ? (realtimeBySymbol?.[effectiveMeta.stock_ticker] ?? [])
            .filter((record) =>
              String(record.date || '').startsWith(chartSessionDateKey)
            )
            .map((record) => new Date(String(record.date).replace(' ', 'T')))
            .filter((date) => !Number.isNaN(date.getTime()))
            .sort((a, b) => a.getTime() - b.getTime())
            .pop()
        : undefined;

      const todayPoints = pointsWithEodClose
        .filter((p) => {
          if (typeof p.stock !== 'number') return false;
          const chartPoint = p as PriceChartPoint;
          if (chartPoint.isEodClose) return !pollIntraday;
          if (!latestStockRealtimeTime) return true;
          return p.time <= latestStockRealtimeTime;
        })
        .map((p) => {
          // Return shape matching buildVolatilityChartPoints result
          const point: VolatilityChartPoint = {
            time: p.time,
            price: p.stock as number,
          };
          // Inject the active volatility key
          if (latestVol !== null && !Number.isNaN(latestVol)) {
            point[activeVolKey] = latestVol;
          }
          return point;
        })
        .sort((a, b) => a.time.getTime() - b.time.getTime());

      return applyResolvedTailPrice(todayPoints);
    }

    const periods = activePeriod ? [activePeriod] : [];

    const points = buildVolatilityChartPoints(
      instrumentVolForChart,
      priceHistory,
      periods
    );

    // Filter points to match the active period explicitly
    // This ensures X-axis is "30 days" even if we fetched extra for buffer
    const historicalPoints = points.filter(
      (p) => p.time.getTime() >= historyStartDate.getTime()
    );

    // Use EOD/DB as the spine, with latest 1-minute data merged at the right edge when available.
    if (
      hasResolvedLiveIntraday &&
      realtimeBySymbol &&
      effectiveMeta?.stock_ticker
    ) {
      const latestRecord = getLatestRealtimeRecord(
        realtimeBySymbol,
        effectiveMeta.stock_ticker
      );

      if (latestRecord) {
        const lastHist = historicalPoints[historicalPoints.length - 1];
        const extraFields = lastHist
          ? { [activeVolKey]: lastHist[activeVolKey] }
          : undefined;

        const mergedHistoricalPoints = mergeLatestRealtimePoint(
          historicalPoints,
          latestRecord,
          'price',
          undefined,
          extraFields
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
    eodStockPriceHistory,
    priceHistory,
    instrumentVolForChart,
    activePeriod,
    historyStartDate,
    isToday,
    realtimeBySymbol,
    effectiveMeta,
    filteredStocksVol,
    activeVolKey,
    resolvedDisplayPrice,
    hasResolvedLiveIntraday,
    pollIntraday,
    historicalEod,
    sessionClose,
    sessionOpen,
    chartSessionDateKey,
    tradingDateKey,
  ]);

  // Compute axis ranges
  const priceValues = chartData
    .map((p) => p.price)
    .filter((v): v is number => typeof v === 'number');
  const minPrice = priceValues.length ? Math.min(...priceValues) : 0;
  const maxPrice = priceValues.length ? Math.max(...priceValues) : 1;
  const priceDecimals = getPriceDecimalsForRange(minPrice, maxPrice);
  const priceAxisScale = getPriceAxisScale(minPrice, maxPrice);

  const activeVolKeys = [activeVolKey] as Array<
    | 'volatility7Days'
    | 'volatility30Days'
    | 'volatility60Days'
    | 'volatility90Days'
  >;

  const volValues: number[] = [];
  chartData.forEach((p) => {
    activeVolKeys.forEach((k) => {
      const v = p[k];
      if (typeof v === 'number') volValues.push(v);
    });
  });
  const volMin = volValues.length ? Math.min(...volValues) : 0;
  const volMax = volValues.length ? Math.max(...volValues) : 1;
  const volPad = (volMax - volMin || Math.abs(volMax) || 1) * 0.05;

  const isLoading =
    isLoadingInstVol ||
    isLoadingEod ||
    isLoadingDbPrice ||
    (isToday ? intradayLoading || realtimeLoading : false);
  const hasError = isErrorInstVol || isErrorEod;
  const hasData = chartData.length > 0;

  // Build ECharts options
  // Build ECharts options
  // Build ECharts options
  const chartOptions = useMemo(() => {
    const sessionStartTime = (() => {
      if (!isToday) return historyStartDate.getTime();
      const firstPointTime = chartData[0]?.time;
      if (!firstPointTime) return historyStartDate.getTime();
      const dateKey = format(firstPointTime, 'yyyy-MM-dd');
      return buildSessionOpenDate(dateKey, sessionOpen).getTime();
    })();

    // Determine color based on active period name
    let activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR; // Default
    if (activeVolKey === 'volatility60Days') {
      activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR;
    } else if (activeVolKey === 'volatility90Days') {
      activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR;
    }

    const option: EChartsOption = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 1200,
      animationEasing: 'cubicOut',

      grid: {
        left: '3%',
        right: '4%',
        top: '10%',
        bottom: '8%',
        containLabel: true,
      },

      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
        },
        axisPointer: {
          type: 'line',
          snap: true,
          lineStyle: {
            color: '#ffffff',
            type: 'solid',
            width: 1,
          },
          label: {
            backgroundColor: '#000',
          },
        },
        formatter: (params: unknown) => {
          if (!Array.isArray(params) || !params.length) return '';
          const typed = params as Array<{
            axisValue?: number;
            seriesName?: string;
            value?: [number, number | null | undefined];
          }>;
          const dateVal = typed[0]?.value?.[0];
          const dateFormat = isToday ? 'MMM dd, HH:mm' : 'MMM dd, yyyy';
          const matchDate = dateVal ? new Date(dateVal) : null;
          const dataPoint = matchDate
            ? chartData.find((p) => p.time.getTime() === matchDate.getTime())
            : null;
          const isAM = Boolean(
            (
              dataPoint as
                | (VolatilityChartPoint & { isAfterMarket?: boolean })
                | null
            )?.isAfterMarket
          );

          const date = dateVal ? format(new Date(dateVal), dateFormat) : '';
          const htmlHeader = `<strong>${date}${
            isAM
              ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>'
              : ''
          }</strong>`;

          const lines = typed
            .map((p) => {
              const val = p.value?.[1];
              if (val === null || val === undefined) return null;
              if (p.seriesName === 'Price') {
                return `Price: ${formatCurrency(
                  Number(val),
                  priceDecimals,
                  localCurrency
                )}`;
              }
              return `${p.seriesName}: ${formatPercentageFromDecimal(
                Number(val)
              )}`;
            })
            .filter(Boolean)
            .join('<br/>');
          return `${htmlHeader}<br/>${lines}`;
        },
      },

      xAxis: {
        type: 'time', // 🔥 KEY FIX
        boundaryGap: ['0%', '0%'],
        min: sessionStartTime,
        axisLabel: {
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          hideOverlap: true,
          formatter: (value: number) => {
            const date = new Date(value);
            return isToday ? format(date, 'HH:mm') : format(date, 'MMM dd');
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
            type: 'dashed',
          },
        },
      },

      yAxis: [
        {
          type: 'value',
          position: 'left',
          min: priceAxisScale.min,
          max: priceAxisScale.max,
          interval: priceAxisScale.interval,
          splitNumber: 4,
          axisLabel: {
            color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
            formatter: (v: number) =>
              formatCurrency(v, priceDecimals, localCurrency),
          },
          splitLine: {
            lineStyle: {
              color: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
              type: 'dashed',
            },
          },
        },
        {
          type: 'value',
          position: 'right',
          min: activeVolKeys.length ? volMin - volPad : undefined,
          max: activeVolKeys.length ? volMax + volPad : undefined,
          splitNumber: 4,
          axisLabel: {
            color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
            formatter: (v: number) => formatPercentageFromDecimal(v, 0),
          },
          splitLine: {
            show: false,
          },
        },
      ],

      series: [
        {
          name: 'Price',
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: true, // 🔥 Important
          yAxisIndex: 0,
          lineStyle: {
            color: themeColors.white,
            width: 2,
          },
          data: chartData.map((p) => [
            p.time.getTime(), // 🔥 timestamp, NOT string
            p.price ?? null,
          ]),
          z: 10,
        },

        {
          name: 'Volatility',
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: true,
          yAxisIndex: 1,
          lineStyle: {
            color:
              activeVolKey === 'volatility60Days'
                ? ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR
                : activeVolKey === 'volatility90Days'
                ? ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR
                : ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
            width: 2,
          },
          areaStyle: {
            opacity: 0.2,
            color: {
              type: 'linear' as const,
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: `${activeColor}66` },
                { offset: 1, color: `${activeColor}00` },
              ],
            },
          },
          data: chartData.map((p) => [
            p.time.getTime(),
            p[activeVolKey as keyof typeof p] as number,
          ]),
          z: 1,
        } as EChartsOption['series'],
      ] as EChartsOption['series'],
    };

    return option;
  }, [
    chartData,
    activeVolKeys.length,
    volMin,
    activeVolKey,
    priceDecimals,
    priceAxisScale,
    localCurrency,
    historyStartDate,
    isToday,
    sessionOpen,
  ]);

  return (
    <Box sx={styles.container}>
      <SectionHeader title={ChartLabels.VOLATILITY_OVERVIEW} innerHeader />
      <CardLayout variant="black" sx={styles.cardContainer}>
        <Box sx={styles.headerContainer}>
          <VolatilityChartHeader
            rsiValue={latestRSI}
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
          />
        </Box>
        <Box sx={styles.chartContainer}>
          {isLoading && (
            <Box
              sx={{
                color: 'text.secondary',
                textAlign: 'center',
                width: '100%',
              }}
            >
              Loading chart...
            </Box>
          )}
          {!isLoading && hasError && (
            <Box
              sx={{ color: 'error.main', textAlign: 'center', width: '100%' }}
            >
              Unable to load volatility data
            </Box>
          )}
          {!isLoading && !hasError && !hasData && (
            <Box
              sx={{
                color: 'text.secondary',
                textAlign: 'center',
                width: '100%',
              }}
            >
              No data available
            </Box>
          )}
          {!isLoading && !hasError && hasData && (
            <ReactECharts
              option={chartOptions}
              style={CHART_STYLE}
              notMerge
              lazyUpdate={true}
            />
          )}
        </Box>
        <VolatilityChartLegend
          show30Days={selectedPeriod === '30D'}
          show60Days={selectedPeriod === '60D'}
          show90Days={selectedPeriod === '90D'}
          showPrice
        />
      </CardLayout>
    </Box>
  );
};

export default VolatilityOverviewChart;
