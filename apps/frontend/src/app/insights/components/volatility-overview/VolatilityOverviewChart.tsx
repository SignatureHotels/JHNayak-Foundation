import { useMemo, useState } from 'react';
import { Box, useTheme } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { format } from 'date-fns';
import { ChartConfig, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { formatPercentage, formatPercentageFromDecimal } from '../../../../utils';
import { SectionHeader } from '../../../../components/section-header';
import { VolatilityChartHeader, VolatilityChartLegend } from './';
import { useVolatilityOverviewChartStyles } from './VolatilityOverviewChart.styles';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { subDays, startOfDay } from 'date-fns';
import { buildVolatilityChartPoints } from '../../utils/volatility-chart-transforms';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useStocksPriceVolatility } from '../../../../api-hooks/insights/useStocksPriceVolatility';

interface VolatilityOverviewChartProps {
  stockId: number;
  ticker?: string;
}

const CHART_STYLE = { width: '100%', height: '100%' };

const VolatilityOverviewChart = ({
  stockId,
  ticker,
}: VolatilityOverviewChartProps) => {
  const theme = useTheme();
  const styles = useVolatilityOverviewChartStyles();
  const [activePeriod, setActivePeriod] = useState<
    '30D' | '60D' | '90D' | null
  >('30D');

  const show30Days = activePeriod === '30D';
  const show60Days = activePeriod === '60D';
  const show90Days = activePeriod === '90D';

  // Metadata for symbol (optional ticker-based)
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const symbol = chartMeta?.stock_ticker;
  const localCurrency = chartMeta?.local_currency;

  // Instrument price volatility (use instrumentId = stockId unless specified)
  const {
    data: stocksVol = [],
    isLoading: isLoadingInstVol,
    isError: isErrorInstVol,
  } = useStocksPriceVolatility(stockId, undefined, true);

  const filteredStocksVol = useMemo(() => {
    if (!stocksVol?.length) return [];
    if (!localCurrency) return stocksVol;
    return stocksVol.filter(
      (v) =>
        !v.local_currency || v.local_currency.toLowerCase() === localCurrency.toLowerCase()
    );
  }, [stocksVol, localCurrency]);

  // Derive startDate for price history based on selected period (default 180 days)
  const historyStartDate = useMemo(() => {
    const periodDaysMap: Record<'30D' | '60D' | '90D', number> = {
      '30D': 30,
      '60D': 60,
      '90D': 90,
    };
    const today = startOfDay(new Date());
    const days =
      activePeriod && periodDaysMap[activePeriod] !== undefined
        ? periodDaysMap[activePeriod]
        : 180;
    const candidate = subDays(today, days);
    return Number.isNaN(candidate.getTime()) ? today : candidate;
  }, [activePeriod]);

  // Fetch price history aligned to volatility window
  const startDateParam = useMemo(() => {
    return Number.isNaN(historyStartDate.getTime())
      ? undefined
      : historyStartDate.toISOString();
  }, [historyStartDate]);

  const {
    data: priceHistory = [],
    isLoading: isLoadingPrice,
    isError: isErrorPrice,
  } = useStocksPriceDataHistory(
    stockId,
    startDateParam ? { startDate: startDateParam } : undefined,
    !!stockId
  );

  // Historical EOD via symbol when available (fallback to priceHistory)
  const eodDays = useMemo(() => {
    const diff =
      (startOfDay(new Date()).getTime() - historyStartDate.getTime()) /
      (24 * 60 * 60 * 1000);
    return Math.max(1, Math.ceil(diff));
  }, [historyStartDate]);

  const {
    data: eodBySymbol = {},
    isLoading: isLoadingEod,
    isError: isErrorEod,
  } = useHistoricalPriceEod(
    symbol ? [symbol] : [],
    symbol ? eodDays : undefined,
    Boolean(symbol)
  );

  const priceHistoryFromEod = useMemo(() => {
    if (!symbol) return [];
    const rows = eodBySymbol[symbol];
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => ({
      captured_at: `${r.date}T00:00:00Z`,
      price_local_curr: r.close,
    }));
  }, [eodBySymbol, symbol]);

  const instrumentVolForChart: {
    calc_date?: string;
    period?: string;
    volatility?: number | null | undefined;
    stock_id?: number;
    local_currency?: string;
  }[] = useMemo(() => {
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
  const chartData = useMemo(() => {
    const periods = activePeriod ? [activePeriod] : [];
    const sourceHistory =
      priceHistoryFromEod.length > 0 ? priceHistoryFromEod : priceHistory;
    return buildVolatilityChartPoints(
      instrumentVolForChart,
      sourceHistory,
      periods
    );
  }, [priceHistory, priceHistoryFromEod, instrumentVolForChart, activePeriod]);

  // Compute axis ranges
  const priceValues = chartData
    .map((p) => p.price)
    .filter((v): v is number => typeof v === 'number');
  const minPrice = priceValues.length ? Math.min(...priceValues) : 0;
  const maxPrice = priceValues.length ? Math.max(...priceValues) : 1;
  const pricePad = (maxPrice - minPrice || Math.abs(maxPrice) || 1) * 0.05;
  const leftMin = minPrice - pricePad;
  const leftMax = maxPrice + pricePad;

  const activeVolKeys: Array<
    'volatility30Days' | 'volatility60Days' | 'volatility90Days'
  > = [
    show30Days ? 'volatility30Days' : null,
    show60Days ? 'volatility60Days' : null,
    show90Days ? 'volatility90Days' : null,
  ].filter(Boolean) as Array<
    'volatility30Days' | 'volatility60Days' | 'volatility90Days'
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
    isLoadingInstVol || (symbol ? isLoadingEod : isLoadingPrice);
  const hasError = isErrorInstVol || (symbol ? isErrorEod : isErrorPrice);
  const hasData = chartData.length > 0;

  // Build ECharts options
  const chartOptions = useMemo(() => {
    const xData = chartData.map((p) =>
      p.time ? format(new Date(p.time), 'MMM dd') : ''
    );

    type VolKey = 'volatility30Days' | 'volatility60Days' | 'volatility90Days';

    const priceSeries = chartData.map((p) => [
      p.time ? format(new Date(p.time), 'MMM dd') : '',
      p.price ?? null,
    ]);

    const getVolValue = (
      p: (typeof chartData)[number],
      k: VolKey
    ): number | null => {
      const v = (p as unknown as Record<VolKey, number | null | undefined>)[k];
      return v ?? null;
    };

    // Determine color based on active period
    let activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR; // Default
    if (show60Days) {
      activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR;
    } else if (show90Days) {
      activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR;
    }

    const buildArea = () => ({
      color: {
        type: 'linear' as const,
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: `${activeColor}66` }, // 40% opacity
          { offset: 1, color: `${activeColor}00` }, // 0% opacity
        ],
      },
    });

    const series: EChartsOption['series'] = [
      {
        name: 'Price',
        type: 'line',
        data: priceSeries,
        smooth: true,
        yAxisIndex: 0,
        showSymbol: false,
        symbol: 'circle',
        symbolSize: 0,
        lineStyle: {
          color: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
          width: 2,
        },
        itemStyle: {
          color: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
          borderColor: '#fff',
          borderWidth: 1,
        },
        emphasis: {
          focus: 'series',
          scale: true,
        },
      },
    ];

    // Single volatility series (no duplicate instrument series)
    if (show30Days || show60Days || show90Days) {
      type VolKey =
        | 'volatility30Days'
        | 'volatility60Days'
        | 'volatility90Days';
      const key: VolKey = show30Days
        ? 'volatility30Days'
        : show60Days
          ? 'volatility60Days'
          : 'volatility90Days';

      series.push({
        name: 'Volatility',
        type: 'line',
        data: chartData.map((p) => [
          p.time ? format(new Date(p.time), 'MMM dd') : '',
          getVolValue(p, key),
        ]),
        smooth: true,
        yAxisIndex: 1,
        showSymbol: false,
        symbol: 'circle',
        symbolSize: 0,
        lineStyle: {
          color: activeColor,
          width: 2,
        },
        itemStyle: {
          color: activeColor,
          borderColor: '#fff',
          borderWidth: 1,
        },
        areaStyle: buildArea(),
        emphasis: {
          focus: 'series',
          scale: true,
        },
      });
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
          if (!Array.isArray(params)) return '';
          const typed = params as Array<{
            axisValueLabel?: string;
            seriesName?: string;
            value?: [string, number | null | undefined];
          }>;
          const date = typed[0]?.axisValueLabel || '';
          const lines = typed
            .map((p) => {
              const val = p.value?.[1];
              if (val === null || val === undefined) return null;
              if (p.seriesName === 'Price') {
                return `${p.seriesName}: ${Number(val).toFixed(2)}`;
              }
              // Volatility is a ratio (0.35), so use formatPercentageFromDecimal (x100 -> 35%)
              return `${p.seriesName}: ${formatPercentageFromDecimal(Number(val))}`;
            })
            .filter(Boolean)
            .join('<br/>');
          return `${date}<br/>${lines}`;
        },
      },
      xAxis: {
        type: 'category',
        data: xData,
        axisLabel: {
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        axisLine: {
          lineStyle: {
            color: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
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
          min: leftMin,
          max: leftMax,
          splitNumber: 4, // Reduce grid density
          axisLabel: {
            color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
            formatter: (value: number) =>
              typeof value === 'number' ? value.toFixed(1) : `${value}`,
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
          splitNumber: 4, // Align with left axis
          axisLabel: {
            color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
            // Volatility is raw ratio (0.35), format as % (35%)
            formatter: (value: number) => formatPercentageFromDecimal(value, 0),
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series,
    };

    return option;
  }, [
    chartData,
    activeVolKeys.length,
    leftMin,
    leftMax,
    volMin,
    volMax,
    volPad,
    show30Days,
    show60Days,
    show90Days,
    theme.typography.body2.fontSize,
  ]);

  return (
    <Box sx={styles.container}>
      <SectionHeader title={ChartLabels.VOLATILITY_OVERVIEW} innerHeader />
      <CardLayout variant="black" sx={styles.cardContainer}>
        <Box sx={styles.headerContainer}>
          <VolatilityChartHeader
            show30Days={show30Days}
            show60Days={show60Days}
            show90Days={show90Days}
            on30DaysChange={(checked) =>
              setActivePeriod(checked ? '30D' : null)
            }
            on60DaysChange={(checked) =>
              setActivePeriod(checked ? '60D' : null)
            }
            on90DaysChange={(checked) =>
              setActivePeriod(checked ? '90D' : null)
            }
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
          show30Days={show30Days}
          show60Days={show60Days}
          show90Days={show90Days}
          showPrice
        />
      </CardLayout>
    </Box>
  );
};

export default VolatilityOverviewChart;
