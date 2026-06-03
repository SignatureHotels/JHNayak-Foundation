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
} from '../../utils/volatility-chart-transforms';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { Timeframe } from '../../utils/historical-price-transform';

import { useStocksPriceVolatility } from '../../../../api-hooks/insights/useStocksPriceVolatility';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import { transformRealtimeToChart } from '../../utils/price-chart-transforms';
import { StockChartMetadata } from '../../../../api/insights/insights';
import { normalizeTickerForInsights } from '../../../../utils/normalizeTickerForInsights';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import {
  getPriceAxisScale,
  getPriceDecimalsForRange,
} from '../../utils/price-formatting';

interface VolatilityOverviewChartProps {
  stockId: number;
  ticker?: string;
  globalTimeframe: Timeframe;
}

const CHART_STYLE = { width: '100%', height: '100%' };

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

  const localCurrency = chartMeta?.local_currency || effectiveMeta?.local_currency;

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
  const symbols = useMemo(
    () => (effectiveMeta?.stock_ticker ? [effectiveMeta.stock_ticker] : []),
    [effectiveMeta?.stock_ticker]
  );
  const { data: realtimeBySymbol, isLoading: realtimeLoading } =
    useRealtimePrices(symbols, !!ticker && symbols.length > 0);

  const { data: afterMarketData } = useAfterMarketData(stockId, !isToday);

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
    return map[globalTimeframe] ?? 185;
  }, [isToday, globalTimeframe]);

  const {
    data: historicalEod = {},
    isLoading: isLoadingEod,
    isError: isErrorEod,
  } = useHistoricalPriceEod(
    symbols,
    eodDaysToFetch,
    !isToday && !!ticker && symbols.length > 0
  );

  const historyStartDateIso = useMemo(
    () => historyStartDate.toISOString(),
    [historyStartDate]
  );

  const { data: dbPriceHistory = [], isLoading: isLoadingDbPrice } =
    useStocksPriceDataHistory(
      stockId,
      { startDate: historyStartDateIso },
      !isToday && !!stockId
    );

  const priceHistory = useMemo(
    () => {
      if (Array.isArray(dbPriceHistory) && dbPriceHistory.length > 0) {
        return dbPriceHistory;
      }
      return eodRowsToPriceHistoryForVolChart(
        effectiveMeta?.stock_ticker
          ? historicalEod[effectiveMeta.stock_ticker]
          : undefined
      );
    },
    [dbPriceHistory, historicalEod, effectiveMeta?.stock_ticker]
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

  // Build chart points combining price history and selected instrument vol period
  // Build chart points combining price history and selected instrument vol period
  const chartData = useMemo(() => {
    if (isToday) {
      if (!realtimeBySymbol || !effectiveMeta?.stock_ticker) return [];
      // Transform realtime
      const realPoints = transformRealtimeToChart(
        realtimeBySymbol,
        effectiveMeta,
        0
      );

      // Filter for strictly today to avoid showing yesterday's data
      const startOfToday = startOfDay(new Date());
      const filteredRealPoints = realPoints.filter(
        (p) => p.time >= startOfToday
      );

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

      return filteredRealPoints
        .filter((p) => typeof p.stock === 'number')
        .map((p) => {
          // Return shape matching buildVolatilityChartPoints result
          const point: any = {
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

    // Append Realtime Point if available and newer
    if (realtimeBySymbol && effectiveMeta?.stock_ticker) {
      const rawRecords = realtimeBySymbol[effectiveMeta.stock_ticker];
      if (Array.isArray(rawRecords) && rawRecords.length > 0) {
        const latestRecord = [...rawRecords]
          .sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
          )
          .pop();

        if (latestRecord) {
          const latestRealTime = new Date(latestRecord.date.replace(' ', 'T'));
          const lastHist = historicalPoints[historicalPoints.length - 1];

          if (lastHist) {
            const isSameDay =
              format(lastHist.time, 'yyyy-MM-dd') ===
              format(latestRealTime, 'yyyy-MM-dd');

            if (isSameDay) {
              lastHist.time = latestRealTime;
              lastHist.price = latestRecord.close;
            } else if (latestRealTime.getTime() > lastHist.time.getTime()) {
              const lastVol = (lastHist as any)[activeVolKey];
              const newPoint: any = {
                time: latestRealTime,
                price: latestRecord.close,
              };
              if (lastVol != null) newPoint[activeVolKey] = lastVol;
              historicalPoints.push(newPoint);
            }
          } else {
            historicalPoints.push({
              time: latestRealTime,
              price: latestRecord.close,
            } as any);
          }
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
          (point as any).afterMarketVolume = amData.off_market_volume;
          (point as any).isAfterMarket = true;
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
            const lastPoint = historicalPoints[historicalPoints.length - 1];
            const lastVol = lastPoint ? (lastPoint as any)[activeVolKey] : null;

            const newPoint: any = {
              time: amTime,
              price: amData.off_market_price,
              isAfterMarket: true,
              afterMarketVolume: amData.off_market_volume,
            };
            if (lastVol != null) newPoint[activeVolKey] = lastVol;
            historicalPoints.push(newPoint);
          }
        });
      }
    }

    return historicalPoints;
  }, [
    priceHistory,
    instrumentVolForChart,
    activePeriod,
    historyStartDate,
    isToday,
    realtimeBySymbol,
    effectiveMeta,
    afterMarketData,
    filteredStocksVol,
    activeVolKey,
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
    (isToday ? realtimeLoading : false);
  const hasError = isErrorInstVol || isErrorEod;
  const hasData = chartData.length > 0;

  // Build ECharts options
  // Build ECharts options
  // Build ECharts options
  const chartOptions = useMemo(() => {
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
          const isAM = (dataPoint as any)?.isAfterMarket;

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
        min: isToday
          ? new Date().setHours(8, 30, 0, 0)
          : historyStartDate.getTime(),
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
