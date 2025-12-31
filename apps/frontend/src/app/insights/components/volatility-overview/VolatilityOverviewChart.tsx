import { useMemo, useState } from 'react';
import { Box, useTheme } from '@mui/material';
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
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { subDays, startOfDay } from 'date-fns';
import { buildVolatilityChartPoints } from '../../utils/volatility-chart-transforms';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';

import { useStocksPriceVolatility } from '../../../../api-hooks/insights/useStocksPriceVolatility';
import { useTechnicalIndicatorRSI } from '../../../../api-hooks/insights/useTechnicalIndicatorRSI';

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

  const localCurrency = chartMeta?.local_currency;

  // Instrument price volatility (use instrumentId = stockId unless specified)
  const {
    data: stocksVol = [],
    isLoading: isLoadingInstVol,
    isError: isErrorInstVol,
  } = useStocksPriceVolatility(stockId, undefined, true);

  // RSI Data
  const { data: rsiData } = useTechnicalIndicatorRSI(
    ticker || '',
    '1min',
    14,
    !!ticker
  );

  const latestRSI = useMemo(() => {
    if (!rsiData || rsiData.length === 0) return undefined;
    return rsiData[0].rsi;
  }, [rsiData]);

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



  // Calculate date range for API filter
  const dateFilters = useMemo(() => {
    let days = 30;
    if (activePeriod === '60D') days = 60;
    if (activePeriod === '90D') days = 90;
    // Add 15 days buffer for chart start smoothness
    const start = subDays(new Date(), days + 15);
    return {
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(new Date(), 'yyyy-MM-dd'),
    };
  }, [activePeriod]);

  // Stocks Price Data History (using stockId)
  const {
    data: priceHistory = [],
    isLoading: isLoadingPrice,
    isError: isErrorPrice,
  } = useStocksPriceDataHistory(stockId, undefined, !!stockId);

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
    const periods = activePeriod ? [activePeriod] : [];

    const points = buildVolatilityChartPoints(
      instrumentVolForChart,
      priceHistory,
      periods
    );

    // Filter points to match the active period explicitly
    // This ensures X-axis is "30 days" even if we fetched extra for buffer
    return points.filter((p) => p.time.getTime() >= historyStartDate.getTime());
  }, [
    priceHistory,
    instrumentVolForChart,
    activePeriod,
    historyStartDate,
  ]);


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
    isLoadingInstVol || isLoadingPrice;
  const hasError = isErrorInstVol || isErrorPrice;
  const hasData = chartData.length > 0;

  // Build ECharts options
  // Build ECharts options
  // Build ECharts options
  const chartOptions = useMemo(() => {
    // Determine color based on active period
    let activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR; // Default
    if (show60Days) {
      activeColor = ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR;
    } else if (show90Days) {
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
          const date = dateVal ? format(new Date(dateVal), 'MMM dd') : '';
          const lines = typed
            .map((p) => {
              const val = p.value?.[1];
              if (val === null || val === undefined) return null;
              if (p.seriesName === 'Price') {
                return `Price: ${Number(val).toFixed(2)}`;
              }
              return `${p.seriesName}: ${formatPercentageFromDecimal(Number(val))}`;
            })
            .filter(Boolean)
            .join('<br/>');
          return `${date}<br/>${lines}`;
        },
      },

      xAxis: {
        type: 'time',                 // 🔥 KEY FIX
        boundaryGap: ['0%', '0%'],
        min: historyStartDate.getTime(),
        axisLabel: {
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          hideOverlap: true,
          formatter: (value: number) => format(new Date(value), 'MMM dd'),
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
          splitNumber: 4,
          axisLabel: {
            color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
            formatter: (v: number) => v.toFixed(1),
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
          connectNulls: true,          // 🔥 Important
          yAxisIndex: 0,
          lineStyle: {
            color: themeColors.white,
            width: 2,
          },
          data: chartData.map((p) => [
            p.time.getTime(),          // 🔥 timestamp, NOT string
            p.price ?? null,
          ]),
          z: 10,
        },

        ...(show30Days || show60Days || show90Days
          ? [
            {
              name: 'Volatility',
              type: 'line',
              smooth: true,
              showSymbol: false,
              connectNulls: true,
              yAxisIndex: 1,
              lineStyle: {
                color: show30Days
                  ? ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR
                  : show60Days
                    ? ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR
                    : ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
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
                show30Days
                  ? p.volatility30Days
                  : show60Days
                    ? p.volatility60Days
                    : p.volatility90Days,
              ]),
              z: 1,
            } as EChartsOption['series'],
          ]
          : []),
      ] as EChartsOption['series'],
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
            rsiValue={latestRSI}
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
