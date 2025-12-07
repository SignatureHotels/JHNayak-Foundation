import { useMemo } from 'react';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import {
  PriceChartData,
  BarChartData,
  GroupedBarChartData,
  StackedBarChartData,
  RevenueBySegmentData,
} from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';
import BaseStackedBarChart from '../base-style-charts/BaseStackedBarChart';
import BaseRevenueBySegmentChart from '../revenue-by-segment/BaseRevenueBySegmentChart';
import { FilterPeriod } from '../../utils/period-mapping';
import { transformValuationChartData } from '../../utils/transform-chart-data';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksValuationTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksValuationTrendAnalysis';

// Import all mock data
import { priceChartData } from '../../mock-data/price-chart-data';
import { valuationChartData } from '../../mock-data/valuation-chart-data';
import { revenueChartData } from '../../mock-data/revenue-chart-data';
import { ebidtaChartData } from '../../mock-data/ebidta-chart-data';
import { incomeChartData } from '../../mock-data/income-chart-data';
import { freeCashFlowChartData } from '../../mock-data/free-cash-flow-chart-data';
import { epsChartData } from '../../mock-data/eps-chart-data';
import { cashDebtChartData } from '../../mock-data/cash-debt-chart-data';
import { revenueBySegmentChartData } from '../../mock-data/revenue-by-segment-chart-data';
import { returnCapitalChartData } from '../../mock-data/return-capital-chart-data';
import { sharesOutstandingChartData } from '../../mock-data/shares-outstanding-chart-data';
import { ratiosChartData } from '../../mock-data/ratios-chart-data';
import { dividendChartData } from '../../mock-data/dividend-chart-data';

export type ChartType =
  | 'price'
  | 'valuation'
  | 'revenue'
  | 'ebidta'
  | 'income'
  | 'freeCashFlow'
  | 'eps'
  | 'cashDepth'
  | 'revenueBySegment'
  | 'returnCapital'
  | 'share'
  | 'ratio'
  | 'dividend';

type ChartBaseType =
  | 'line'
  | 'bar'
  | 'groupedBar'
  | 'stackedBar'
  | 'revenueBySegment';

interface ChartConfig {
  label: string;
  baseType: ChartBaseType;
  defaultData:
    | PriceChartData
    | BarChartData
    | GroupedBarChartData
    | StackedBarChartData
    | RevenueBySegmentData;
  color?: string;
  cashColor?: string;
  debtColor?: string;
}

const chartConfigs: Record<ChartType, ChartConfig> = {
  price: {
    label: COMPONENT_LABELS.PRICE,
    baseType: 'line',
    defaultData: priceChartData,
  },
  valuation: {
    label: COMPONENT_LABELS.VALUATION,
    baseType: 'line',
    defaultData: valuationChartData,
  },
  revenue: {
    label: COMPONENT_LABELS.REVENUE,
    baseType: 'bar',
    defaultData: revenueChartData,
    color: themeColors.lightBlue,
  },
  ebidta: {
    label: COMPONENT_LABELS.EBIDTA,
    baseType: 'bar',
    defaultData: ebidtaChartData,
    color: themeColors.lightBlue,
  },
  income: {
    label: COMPONENT_LABELS.NET_INCOME,
    baseType: 'line',
    defaultData: incomeChartData,
    color: themeColors.red,
  },
  freeCashFlow: {
    label: COMPONENT_LABELS.FREE_CASH_FLOW,
    baseType: 'bar',
    defaultData: freeCashFlowChartData,
    color: themeColors.lightBlue,
  },
  eps: {
    label: COMPONENT_LABELS.EPS,
    baseType: 'line',
    defaultData: epsChartData,
  },
  cashDepth: {
    label: COMPONENT_LABELS.CASH_AND_DEBT,
    baseType: 'stackedBar',
    defaultData: cashDebtChartData,
    cashColor: themeColors.green,
    debtColor: themeColors.white,
  },
  revenueBySegment: {
    label: COMPONENT_LABELS.REVENUE_BY_SEGMENT,
    baseType: 'revenueBySegment',
    defaultData: revenueBySegmentChartData,
  },
  returnCapital: {
    label: COMPONENT_LABELS.RETURN_OF_CAPITAL,
    baseType: 'groupedBar',
    defaultData: returnCapitalChartData,
    color: themeColors.lightBlue,
  },
  share: {
    label: COMPONENT_LABELS.SHARES_OUTSTANDING,
    baseType: 'groupedBar',
    defaultData: sharesOutstandingChartData,
    color: themeColors.lightBlue,
  },
  ratio: {
    label: COMPONENT_LABELS.RATIOS,
    baseType: 'groupedBar',
    defaultData: ratiosChartData,
    color: themeColors.lightBlue,
  },
  dividend: {
    label: COMPONENT_LABELS.DIVIDEND,
    baseType: 'line',
    defaultData: dividendChartData,
  },
};

interface FundamentalChartProps {
  chartType: ChartType;
  selectedPeriod: FilterPeriod;
  data?:
    | PriceChartData
    | BarChartData
    | GroupedBarChartData
    | StackedBarChartData
    | RevenueBySegmentData;
  year?: number;
}

const FundamentalChart = ({
  chartType,
  selectedPeriod,
  data,
  year,
}: FundamentalChartProps) => {
  // Get stockId for API calls (hooks must be called unconditionally)
  const { stockId } = useStockFromTicker();

  // Fetch API data for valuation chart (always call hook, even if not used)
  const { data: valuationApiData, isLoading: isLoadingValuation } =
    useStocksValuationTrendAnalysis(stockId);

  // Transform valuation API data to chart format
  const valuationChartData = useMemo(() => {
    if (chartType === 'valuation' && valuationApiData) {
      const transformed = transformValuationChartData(
        valuationApiData,
        selectedPeriod
      );
      // Debug: Log to verify data flow (remove in production)
      if (process.env.NODE_ENV === 'development') {
        console.log('Valuation Chart Data:', {
          apiDataLength: valuationApiData.length,
          selectedPeriod,
          transformed: transformed ? 'Success' : 'Failed',
          chartDataPoints: transformed?.chartData?.length || 0,
        });
      }
      return transformed;
    }
    return null;
  }, [chartType, valuationApiData, selectedPeriod]);

  const config = chartConfigs[chartType];
  if (!config) {
    return null;
  }

  // Use provided data, transformed API data, or fall back to default mock data
  let rawData = data;

  // For valuation chart, use transformed API data if available
  if (chartType === 'valuation' && valuationChartData) {
    rawData = valuationChartData as PriceChartData;
  } else if (!rawData) {
    rawData = config.defaultData;
  }

  // Show loading state for valuation chart when fetching
  if (chartType === 'valuation' && isLoadingValuation && !valuationChartData) {
    // You can add a loading component here if needed
    // For now, we'll show the default data
    rawData = config.defaultData;
  }

  // Filter data by year if year is provided and years data exists
  // For revenueBySegment, always show all data (full chartData) regardless of year selector
  const chartData =
    chartType === 'revenueBySegment'
      ? rawData // Always show all data for Revenue By Segment
      : year && 'years' in rawData && rawData.years?.[year]
      ? { ...rawData, chartData: rawData.years[year] }
      : rawData;

  // Render the appropriate base chart component
  switch (config.baseType) {
    case 'line':
      return (
        <BaseChart
          title={config.label}
          data={chartData as PriceChartData}
          color={config.color}
        />
      );
    case 'bar':
      return (
        <BaseBarCharts
          title={config.label}
          data={chartData as BarChartData}
          color={config.color}
        />
      );
    case 'groupedBar':
      return (
        <BaseGroupedBarChart
          title={config.label}
          data={chartData as GroupedBarChartData}
          color={config.color}
        />
      );
    case 'stackedBar':
      return (
        <BaseStackedBarChart
          title={config.label}
          data={chartData as StackedBarChartData}
          cashColor={config.cashColor}
          debtColor={config.debtColor}
        />
      );
    case 'revenueBySegment':
      return (
        <BaseRevenueBySegmentChart
          title={config.label}
          data={chartData as RevenueBySegmentData}
        />
      );
    default:
      return null;
  }
};

export default FundamentalChart;
