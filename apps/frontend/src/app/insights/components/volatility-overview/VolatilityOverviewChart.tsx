import { useMemo, useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ChartConfig, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { formatPercentage } from '../../../../utils';
import { SectionHeader } from '../../../../components/section-header';
import { VolatilityChartHeader, VolatilityChartLegend } from './';
import { useVolatilityOverviewChartStyles } from './VolatilityOverviewChart.styles';
import { useStocksPriceDataHistory } from '../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { subDays, startOfDay } from 'date-fns';
import { buildVolatilityChartPoints } from '../../utils/volatility-chart-transforms';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useInstrumentPriceVolatility } from '../../../../api-hooks/insights/useInstrumentPriceVolatility';

interface VolatilityOverviewChartProps {
  stockId: number;
  ticker?: string;
}

const VolatilityOverviewChart = ({
  stockId,
  ticker,
}: VolatilityOverviewChartProps) => {
  const theme = useTheme();
  const styles = useVolatilityOverviewChartStyles();
  const [activePeriod, setActivePeriod] = useState<
    '30D' | '60D' | '90D' | null
  >(null);

  const show30Days = activePeriod === '30D';
  const show60Days = activePeriod === '60D';
  const show90Days = activePeriod === '90D';

  // Metadata for symbol (optional ticker-based)
  const { data: chartMeta } = useStockChartMetadata(ticker || '', !!ticker);
  const symbol = chartMeta?.stock_ticker;
  const localCurrency = chartMeta?.local_currency;

  // Instrument price volatility (use instrumentId = stockId unless specified)
  const {
    data: instrumentVol = [],
    isLoading: isLoadingInstVol,
    isError: isErrorInstVol,
  } = useInstrumentPriceVolatility(stockId, activePeriod || undefined, true);

  const filteredInstrumentVol = useMemo(() => {
    if (!instrumentVol?.length) return [];
    if (!localCurrency) return instrumentVol;
    return instrumentVol.filter(
      (v) =>
        !v.currency || v.currency.toLowerCase() === localCurrency.toLowerCase()
    );
  }, [instrumentVol, localCurrency]);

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
    return filteredInstrumentVol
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
  }, [filteredInstrumentVol, historyStartDate]);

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

  // Build series array based on visibility toggles
  const series: AgCartesianChartOptions['series'] = [];

  // Price line (left axis)
  series.push({
    type: 'line',
    xKey: 'time',
    yKey: 'price',
    yName: 'Price',
    stroke: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
    strokeWidth: 2,
    marker: { enabled: false },
  });

  if (show30Days) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'volatility30Days',
      yName: '30 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (show60Days) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'volatility60Days',
      yName: '60 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (show90Days) {
    series.push({
      type: 'line',
      xKey: 'time',
      yKey: 'volatility90Days',
      yName: '90 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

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

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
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
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          format: '%b %d',
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          formatter: (params: { value: number }) =>
            typeof params.value === 'number'
              ? params.value.toFixed(1)
              : `${params.value}`,
        },
        keys: ['price'],
        min: leftMin,
        max: leftMax,
        nice: true,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        position: 'right',
        title: {
          enabled: false,
        },
        label: {
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          formatter: (params: { value: number }) => {
            return formatPercentage(params.value);
          },
        },
        keys: ['volatility30Days', 'volatility60Days', 'volatility90Days'],
        min: activeVolKeys.length ? volMin - volPad : undefined,
        max: activeVolKeys.length ? volMax + volPad : undefined,
        nice: true,
        gridLine: {
          enabled: false,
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
            <AgCharts options={chartOptions} />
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
