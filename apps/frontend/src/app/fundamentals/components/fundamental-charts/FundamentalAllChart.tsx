import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import {
  PriceChartData,
  BarChartData,
  GroupedBarChartData,
  StackedBarChartData,
} from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';
import BaseStackedBarChart from '../base-style-charts/BaseStackedBarChart';

// Import all mock data
import { priceChartData } from '../../mock-data/price-chart-data';
import { valuationChartData } from '../../mock-data/valuation-chart-data';
import { revenueChartData } from '../../mock-data/revenue-chart-data';
import { ebidtaChartData } from '../../mock-data/ebidta-chart-data';
import { incomeChartData } from '../../mock-data/income-chart-data';
import { freeCashFlowChartData } from '../../mock-data/free-cash-flow-chart-data';
import { epsChartData } from '../../mock-data/eps-chart-data';
import { cashDebtChartData } from '../../mock-data/cash-debt-chart-data';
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
  | 'returnCapital'
  | 'share'
  | 'ratio'
  | 'dividend';

type ChartBaseType = 'line' | 'bar' | 'groupedBar' | 'stackedBar';

interface ChartConfig {
  label: string;
  baseType: ChartBaseType;
  defaultData:
    | PriceChartData
    | BarChartData
    | GroupedBarChartData
    | StackedBarChartData;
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
  data?:
    | PriceChartData
    | BarChartData
    | GroupedBarChartData
    | StackedBarChartData;
  year?: number;
}

const FundamentalChart = ({ chartType, data, year }: FundamentalChartProps) => {
  const config = chartConfigs[chartType];
  if (!config) {
    return null;
  }

  // Use provided data or fall back to default mock data
  const rawData = data || config.defaultData;

  // Filter data by year if year is provided and years data exists
  const chartData =
    year && 'years' in rawData && rawData.years?.[year]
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
    default:
      return null;
  }
};

export default FundamentalChart;
