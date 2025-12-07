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
import { filterChartDataByYearRange } from '../../utils/transform-chart-data';
import { transformValuationChartData } from '../../utils/valuation-transform-chart-data';
import { transformPriceChartData } from '../../utils/price-transform-chart-data';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksValuationTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksValuationTrendAnalysis';
import { useStocksPriceTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksPriceTrendAnalysis';

// Import all mock data
// import { priceChartData } from '../../mock-data/price-chart-data'; // Commented out to use real API data
// import { valuationChartData } from '../../mock-data/valuation-chart-data'; // Commented out to use real API data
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
    // defaultData: priceChartData, // Commented out to use real API data
    defaultData: {
      currentPrice: 0,
      priceChange: 0,
      chartData: [],
    },
  },
  valuation: {
    label: COMPONENT_LABELS.VALUATION,
    baseType: 'line',
    // defaultData: valuationChartData, // Commented out to use real API data
    defaultData: {
      currentPrice: 0,
      priceChange: 0,
      chartData: [],
    },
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

  // Fetch API data for price chart (always call hook, even if not used)
  const { data: priceApiData, isLoading: isLoadingPrice } =
    useStocksPriceTrendAnalysis(stockId);

  // Transform valuation API data to chart format
  const valuationChartData = useMemo(() => {
    if (chartType === 'valuation' && valuationApiData) {
      const transformed = transformValuationChartData(
        valuationApiData,
        selectedPeriod
      );
      // Debug: Log to verify data flow (remove in production)
      if (process.env.NODE_ENV === 'development') {
        console.log('🔵 Valuation Chart Data (Transformed):', {
          apiDataLength: valuationApiData.length,
          selectedPeriod,
          transformed: transformed ? 'Success' : 'Failed',
          chartDataPoints: transformed?.chartData?.length || 0,
          chartData: transformed?.chartData,
          currentPrice: transformed?.currentPrice,
          priceChange: transformed?.priceChange,
        });
      }
      return transformed;
    }
    if (process.env.NODE_ENV === 'development' && chartType === 'valuation') {
      console.log('🔴 Valuation Chart Data: No API data or wrong chart type', {
        chartType,
        hasApiData: !!valuationApiData,
        apiDataLength: valuationApiData?.length || 0,
      });
    }
    return null;
  }, [chartType, valuationApiData, selectedPeriod]);

  // Transform price API data to chart format
  const priceChartData = useMemo(() => {
    if (chartType === 'price' && priceApiData) {
      const transformed = transformPriceChartData(priceApiData, selectedPeriod);
      // Debug: Log to verify data flow (remove in production)
      if (process.env.NODE_ENV === 'development') {
        console.log('🔵 Price Chart Data (Transformed):', {
          apiDataLength: priceApiData.length,
          selectedPeriod,
          transformed: transformed ? 'Success' : 'Failed',
          chartDataPoints: transformed?.chartData?.length || 0,
          chartData: transformed?.chartData,
          currentPrice: transformed?.currentPrice,
          priceChange: transformed?.priceChange,
        });
      }
      return transformed;
    }
    if (process.env.NODE_ENV === 'development' && chartType === 'price') {
      console.log('🔴 Price Chart Data: No API data or wrong chart type', {
        chartType,
        hasApiData: !!priceApiData,
        apiDataLength: priceApiData?.length || 0,
      });
    }
    return null;
  }, [chartType, priceApiData, selectedPeriod]);

  const config = chartConfigs[chartType];
  if (!config) {
    return null;
  }

  // Use provided data, transformed API data, or fall back to default mock data
  let rawData = data;

  // For valuation chart, prioritize transformed API data
  if (chartType === 'valuation') {
    if (valuationChartData) {
      // Use real API data - THIS IS THE REAL DATA
      rawData = valuationChartData as PriceChartData;
      if (process.env.NODE_ENV === 'development') {
        console.log('✅ Using REAL API data for valuation:', {
          chartDataLength: rawData.chartData?.length || 0,
          currentPrice: rawData.currentPrice,
        });
      }
    } else if (isLoadingValuation) {
      // Show empty data while loading (not mock data)
      rawData = config.defaultData; // Empty data structure
      if (process.env.NODE_ENV === 'development') {
        console.log('⏳ Valuation loading, using empty data');
      }
    } else {
      // No API data available - use empty default (not mock)
      rawData = config.defaultData;
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️ No valuation API data, using empty default');
      }
    }
  } else if (chartType === 'price') {
    // For price chart, prioritize transformed API data
    if (priceChartData) {
      // Use real API data - THIS IS THE REAL DATA
      rawData = priceChartData as PriceChartData;
      if (process.env.NODE_ENV === 'development') {
        console.log('✅ Using REAL API data for price:', {
          chartDataLength: rawData.chartData?.length || 0,
          currentPrice: rawData.currentPrice,
        });
      }
    } else if (isLoadingPrice) {
      // Show empty data while loading (not mock data)
      rawData = config.defaultData; // Empty data structure
      if (process.env.NODE_ENV === 'development') {
        console.log('⏳ Price loading, using empty data');
      }
    } else {
      // No API data available - use empty default (not mock)
      rawData = config.defaultData;
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️ No price API data, using empty default');
      }
    }
  } else if (!rawData) {
    // For other charts, use default mock data
    rawData = config.defaultData;
  }

  // Filter data by year if year is provided and years data exists
  // For revenueBySegment, always show all data (full chartData) regardless of year selector
  // For valuation and price charts with API data, apply year range filtering
  const finalChartData =
    chartType === 'revenueBySegment'
      ? rawData // Always show all data for Revenue By Segment
      : (chartType === 'valuation' && valuationChartData && year) ||
        (chartType === 'price' && priceChartData && year)
      ? (() => {
          // Apply year range filter for valuation/price chart in modal
          const filtered = filterChartDataByYearRange(
            rawData as PriceChartData,
            year
          );
          if (process.env.NODE_ENV === 'development') {
            const rawPriceData = rawData as PriceChartData;
            console.log(
              `📅 ${
                chartType === 'valuation' ? 'Valuation' : 'Price'
              } Chart - Year Filter Applied:`,
              {
                yearRange: year,
                originalDataPoints: rawPriceData.chartData?.length || 0,
                filteredDataPoints: filtered.chartData?.length || 0,
                originalPeriods:
                  rawPriceData.chartData?.map((p) => p.month) || [],
                filteredPeriods: filtered.chartData?.map((p) => p.month) || [],
              }
            );
          }
          return filtered;
        })()
      : (chartType === 'valuation' && valuationChartData) ||
        (chartType === 'price' && priceChartData)
      ? rawData // For valuation/price with API data but no year filter, use all data
      : year && 'years' in rawData && rawData.years?.[year]
      ? { ...rawData, chartData: rawData.years[year] }
      : rawData;

  // Debug: Log final chart data
  if (
    process.env.NODE_ENV === 'development' &&
    (chartType === 'valuation' || chartType === 'price')
  ) {
    const priceData = finalChartData as PriceChartData;
    console.log(
      `🟢 Final Chart Data for ${
        chartType === 'valuation' ? 'Valuation' : 'Price'
      }:`,
      {
        selectedPeriod,
        yearFilter: year || 'none',
        hasApiChartData:
          chartType === 'valuation' ? !!valuationChartData : !!priceChartData,
        rawDataChartDataLength: rawData?.chartData?.length || 0,
        finalChartDataLength: priceData?.chartData?.length || 0,
        rawDataPeriods:
          (rawData as PriceChartData)?.chartData?.map((p) => p.month) || [],
        finalChartDataPeriods: priceData?.chartData?.map((p) => p.month) || [],
        finalChartData: priceData?.chartData,
        currentPrice: priceData?.currentPrice,
        priceChange: priceData?.priceChange,
      }
    );
  }

  // Render the appropriate base chart component
  switch (config.baseType) {
    case 'line':
      return (
        <BaseChart
          title={config.label}
          data={finalChartData as PriceChartData}
          color={config.color}
        />
      );
    case 'bar':
      return (
        <BaseBarCharts
          title={config.label}
          data={finalChartData as BarChartData}
          color={config.color}
        />
      );
    case 'groupedBar':
      return (
        <BaseGroupedBarChart
          title={config.label}
          data={finalChartData as GroupedBarChartData}
          color={config.color}
        />
      );
    case 'stackedBar':
      return (
        <BaseStackedBarChart
          title={config.label}
          data={finalChartData as StackedBarChartData}
          cashColor={config.cashColor}
          debtColor={config.debtColor}
        />
      );
    case 'revenueBySegment':
      return (
        <BaseRevenueBySegmentChart
          title={config.label}
          data={finalChartData as RevenueBySegmentData}
        />
      );
    default:
      return null;
  }
};

export default FundamentalChart;
