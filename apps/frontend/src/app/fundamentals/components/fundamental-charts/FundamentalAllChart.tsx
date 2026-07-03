import { useMemo, useCallback } from 'react';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import {
  PriceChartData,
  BarChartData,
  GroupedBarChartData,
  StackedBarChartData,
  RevenueBySegmentData,
  CombinationChartData,
} from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';
import BaseStackedBarChart from '../base-style-charts/BaseStackedBarChart';
import BaseCombinationChart from '../base-style-charts/BaseCombinationChart';
import BaseRevenueBySegmentChart from '../revenue-by-segment/BaseRevenueBySegmentChart';
import { FilterPeriod } from '../../utils/period-mapping';
import {
  filterChartDataByYearRange,
  filterBarChartDataByYearRange,
  filterGroupedBarChartDataByYearRange,
  filterStackedBarChartDataByYearRange,
} from '../../utils/transform-chart-data';
import { transformValuationChartData } from '../../utils/valuation-transform-chart-data';
import { transformNetIncomeChartData } from '../../utils/net-income-transform-chart-data';
import { transformEpsChartData } from '../../utils/eps-transform-chart-data';
import { transformRevenueChartData } from '../../utils/revenue-transform-chart-data';
import { transformEbitdaChartData } from '../../utils/ebitda-transform-chart-data';
import { transformReturnOfCapitalChartData } from '../../utils/return-capital-transform-chart-data';
import { transformSharesOutstandingChartData } from '../../utils/shares-outstanding-transform-chart-data';
import { transformCashDebtChartData } from '../../utils/cash-debt-transform-chart-data';
import { transformRatiosChartData } from '../../utils/ratios-transform-chart-data';
import { transformFreeCashFlowChartData } from '../../utils/free-cash-flow-transform-chart-data';
import { transformPriceToEarningChartData } from '../../utils/price-to-earning-transform-chart-data';
import { transformRevenueBySegmentChartData } from '../../utils/revenue-by-segment-transform-chart-data';
import { transformDividendChartData } from '../../utils/dividend-transform-chart-data';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksValuationTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksValuationTrendAnalysis';
import { useStocksNetIncomeTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksNetIncomeTrendAnalysis';
import { useStocksEpsTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksEpsTrendAnalysis';
import { useStocksRevenueTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksRevenueTrendAnalysis';
import { useStocksEbitdaTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksEbitdaTrendAnalysis';
import { useStocksReturnOfCapitalTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksReturnOfCapitalTrendAnalysis';
import { useStocksSharesOutstandingTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksSharesOutstandingTrendAnalysis';
import { useStocksCashDebtTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksCashDebtTrendAnalysis';
import { useStocksRatiosTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksRatiosTrendAnalysis';
import { useStocksFreeCashFlowTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksFreeCashFlowTrendAnalysis';
import { useStocksPriceToEarningTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksPriceToEarningTrendAnalysis';
import { useStocksRevenueBySegmentTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksRevenueBySegmentTrendAnalysis';
import { useStocksDividendTrendAnalysis } from '../../../../api-hooks/fundamentals/useStocksDividendTrendAnalysis';
import {
  StocksFreeCashFlowMetricType,
  StocksPriceToEarningMetricType,
} from '@ef-workspace/shared-utility';
import { transformHistoricalEodToFundamentalChart } from '../../utils/historical-eod-transform';
import { transformFundingSourcesChartData } from '../../utils/funding-sources-transform-chart-data';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useResolvedStockPriceDisplay } from '../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import { useStocksFundingSourcesAnalysis } from '../../../../api-hooks/fundamentals/useStocksFundingSourcesAnalysis';
import { getPriceDecimalsForRange } from '../../../insights/utils/price-formatting';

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
  | 'priceToEarning'
  | 'priceToEarning'
  | 'dividend'
  | 'fundingSources';

type ChartBaseType =
  | 'line'
  | 'bar'
  | 'groupedBar'
  | 'stackedBar'
  | 'revenueBySegment'
  | 'combination';

interface ChartConfig {
  label: string;
  baseType: ChartBaseType;
  defaultData:
  | PriceChartData
  | BarChartData
  | GroupedBarChartData
  | StackedBarChartData
  | RevenueBySegmentData
  | CombinationChartData;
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
    // defaultData: revenueChartData, // Commented out to use real API data
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  ebidta: {
    label: COMPONENT_LABELS.EBIDTA,
    baseType: 'bar',
    // defaultData: ebidtaChartData, // Commented out to use real API data
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  income: {
    label: COMPONENT_LABELS.NET_INCOME,
    baseType: 'bar',
    // defaultData: incomeChartData, // Commented out to use real API data
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  freeCashFlow: {
    label: COMPONENT_LABELS.FREE_CASH_FLOW,
    baseType: 'bar',
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  eps: {
    label: COMPONENT_LABELS.EPS,
    baseType: 'line',
    // defaultData: epsChartData, // Commented out to use real API data
    defaultData: {
      currentPrice: 0,
      priceChange: 0,
      chartData: [],
    },
  },
  cashDepth: {
    label: COMPONENT_LABELS.CASH_AND_DEBT,
    baseType: 'stackedBar',
    // defaultData: cashDebtChartData, // Commented out to use real API data
    defaultData: {
      chartData: [],
    },
    cashColor: themeColors.green,
    debtColor: themeColors.white,
  },
  revenueBySegment: {
    label: COMPONENT_LABELS.REVENUE_BY_SEGMENT,
    baseType: 'revenueBySegment',
    // defaultData: revenueBySegmentChartData, // Commented out to use real API data
    defaultData: {
      chartData: [],
    },
  },
  returnCapital: {
    label: COMPONENT_LABELS.RETURN_OF_CAPITAL,
    baseType: 'groupedBar',
    // defaultData: returnCapitalChartData, // Commented out to use real API data
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  share: {
    label: COMPONENT_LABELS.SHARES_OUTSTANDING,
    baseType: 'groupedBar',
    // defaultData: sharesOutstandingChartData, // Commented out to use real API data
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  ratio: {
    label: COMPONENT_LABELS.RATIOS,
    baseType: 'groupedBar',
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
    color: themeColors.lightBlue,
  },
  priceToEarning: {
    label: 'Price To Earning',
    baseType: 'line',
    defaultData: {
      currentPrice: 0,
      priceChange: 0,
      chartData: [],
    },
    color: themeColors.green,
  },
  dividend: {
    label: COMPONENT_LABELS.DIVIDEND,
    baseType: 'line',
    defaultData: {
      currentPrice: 0,
      priceChange: 0,
      chartData: [],
    },
  },
  fundingSources: {
    label: 'Funding Sources',
    baseType: 'combination',
    defaultData: {
      currentValue: 0,
      valueChange: 0,
      chartData: [],
    },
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
  | RevenueBySegmentData
  | CombinationChartData;
  year?: number;
  ratioMetric?: string;
  freeCashFlowMetric?: StocksFreeCashFlowMetricType;
  priceToEarningMetric?: StocksPriceToEarningMetricType;
}

const FundamentalChart = ({
  chartType,
  selectedPeriod,
  data,
  year,
  ratioMetric,
  freeCashFlowMetric,
  priceToEarningMetric,
}: FundamentalChartProps) => {
  // Get stockId for API calls
  const { stockId: tickerStockId, ticker, stockData } = useStockFromTicker();
  const stockId = tickerStockId;
  const currencyCode = stockData?.local_currency;

  // Fetch API data only for the currently displayed chart
  const {
    data: valuationApiData,
    isLoading: isLoadingValuation,
    ref: valuationRef,
  } = useStocksValuationTrendAnalysis(stockId, chartType === 'valuation');

  const isPriceChart = chartType === 'price';

  const { data: chartMeta } = useStockChartMetadata(
    ticker || '',
    isPriceChart && !!ticker
  );

  const eodSymbol = chartMeta?.stock_ticker || ticker || '';

  const {
    displayPrice,
    displayChangePct,
    priceDecimals,
    percentDecimals,
  } = useResolvedStockPriceDisplay(stockId, isPriceChart ? ticker : undefined);

  const {
    data: netIncomeApiData,
    isLoading: isLoadingNetIncome,
    ref: netIncomeRef,
  } = useStocksNetIncomeTrendAnalysis(stockId, chartType === 'income');

  const {
    data: epsApiData,
    isLoading: isLoadingEps,
    ref: epsRef,
  } = useStocksEpsTrendAnalysis(stockId, chartType === 'eps');

  const {
    data: revenueApiData,
    isLoading: isLoadingRevenue,
    ref: revenueRef,
  } = useStocksRevenueTrendAnalysis(stockId, chartType === 'revenue');

  const {
    data: ebitdaApiData,
    isLoading: isLoadingEbitda,
    ref: ebitdaRef,
  } = useStocksEbitdaTrendAnalysis(stockId, chartType === 'ebidta');

  const {
    data: returnOfCapitalApiData,
    isLoading: isLoadingReturnOfCapital,
    ref: returnCapitalRef,
  } = useStocksReturnOfCapitalTrendAnalysis(
    stockId,
    chartType === 'returnCapital'
  );

  const {
    data: sharesOutstandingApiData,
    isLoading: isLoadingSharesOutstanding,
    ref: sharesOutstandingRef,
  } = useStocksSharesOutstandingTrendAnalysis(stockId, chartType === 'share');

  const {
    data: cashDebtApiData,
    isLoading: isLoadingCashDebt,
    ref: cashDebtRef,
  } = useStocksCashDebtTrendAnalysis(stockId);

  const {
    data: ratiosApiData,
    isLoading: isLoadingRatios,
    ref: ratiosRef,
  } = useStocksRatiosTrendAnalysis(stockId, ratioMetric, chartType === 'ratio');

  const {
    data: freeCashFlowApiData,
    isLoading: isLoadingFreeCashFlow,
    ref: freeCashFlowRef,
  } = useStocksFreeCashFlowTrendAnalysis(
    stockId,
    freeCashFlowMetric,
    chartType === 'freeCashFlow'
  );

  const {
    data: priceToEarningApiData,
    isLoading: isLoadingPriceToEarning,
    ref: priceToEarningRef,
  } = useStocksPriceToEarningTrendAnalysis(
    stockId,
    priceToEarningMetric,
    chartType === 'priceToEarning'
  );

  const { data: revenueBySegmentApiData, ref: revenueBySegmentRef } =
    useStocksRevenueBySegmentTrendAnalysis(
      stockId,
      chartType === 'revenueBySegment'
    );

  const {
    data: dividendApiData,
    isLoading: isLoadingDividend,
    ref: dividendRef,
  } = useStocksDividendTrendAnalysis(stockId, chartType === 'dividend');

  const {
    data: fundingSourcesApiData,
    isLoading: isLoadingFundingSources,
    ref: fundingSourcesRef,
  } = useStocksFundingSourcesAnalysis(stockId, chartType === 'fundingSources');

  // Transform valuation API data to chart format
  const valuationChartData = useMemo(() => {
    if (chartType === 'valuation' && valuationApiData) {
      return transformValuationChartData(valuationApiData, selectedPeriod);
    }
    return null;
  }, [chartType, valuationApiData, selectedPeriod]);

  // Price chart line: always from historical EOD endpoint (same source as insights fallback)
  const { data: historicalPriceBySymbol, isLoading: isLoadingHistoricalPrice } =
    useHistoricalPriceEod(
      eodSymbol ? [eodSymbol] : [],
      3650, // Fetch ~10 years to support "5 Years" filter
      isPriceChart && !!eodSymbol
    );

  const priceChartData = useMemo(() => {
    if (!isPriceChart || !historicalPriceBySymbol || !eodSymbol) {
      return null;
    }

    const eodData = historicalPriceBySymbol[eodSymbol];
    const transformedData = transformHistoricalEodToFundamentalChart(
      eodData,
      selectedPeriod
    );

    if (!transformedData) {
      return null;
    }

    const resolvedPrice =
      typeof displayPrice === 'number'
        ? displayPrice
        : Number(displayPrice);
    const resolvedChangePct =
      typeof displayChangePct === 'number'
        ? displayChangePct
        : Number(displayChangePct);

    const hasResolvedPrice =
      Number.isFinite(resolvedPrice) && resolvedPrice > 0;
    let chartData = transformedData.chartData;

    if (hasResolvedPrice && chartData.length > 0) {
      const lastIndex = chartData.length - 1;
      chartData = chartData.map((point, index) =>
        index === lastIndex ? { ...point, price: resolvedPrice } : point
      );
    }

    return {
      ...transformedData,
      chartData,
      currentPrice: hasResolvedPrice
        ? resolvedPrice
        : transformedData.currentPrice,
      priceChange: Number.isFinite(resolvedChangePct)
        ? resolvedChangePct
        : transformedData.priceChange,
    };
  }, [
    isPriceChart,
    historicalPriceBySymbol,
    eodSymbol,
    selectedPeriod,
    displayPrice,
    displayChangePct,
  ]);

  const priceYAxisDecimals = useMemo(() => {
    if (!isPriceChart || !priceChartData?.chartData?.length) {
      return 2;
    }

    const prices = priceChartData.chartData
      .map((point) =>
        typeof point.price === 'number'
          ? point.price
          : parseFloat(String(point.price))
      )
      .filter((price) => Number.isFinite(price));

    if (!prices.length) {
      return 2;
    }

    return Math.min(
      2,
      getPriceDecimalsForRange(Math.min(...prices), Math.max(...prices))
    );
  }, [isPriceChart, priceChartData]);

  // Transform net income API data to chart format
  const netIncomeChartData = useMemo(() => {
    if (chartType === 'income' && netIncomeApiData) {
      const transformed = transformNetIncomeChartData(
        netIncomeApiData,
        selectedPeriod
      );
      if (transformed) {
        return {
          currentValue: transformed.currentPrice,
          valueChange: transformed.priceChange,
          chartData: transformed.chartData.map((d) => ({
            quarter: d.month,
            value: d.price,
            label: d.month,
          })),
        };
      }
    }
    return null;
  }, [chartType, netIncomeApiData, selectedPeriod]);

  // Transform EPS API data to chart format
  const epsChartData = useMemo(() => {
    if (chartType === 'eps' && epsApiData) {
      return transformEpsChartData(epsApiData, selectedPeriod);
    }
    return null;
  }, [chartType, epsApiData, selectedPeriod]);

  // Transform revenue API data to chart format
  const revenueChartData = useMemo(() => {
    if (chartType === 'revenue' && revenueApiData) {
      return transformRevenueChartData(revenueApiData, selectedPeriod);
    }
    return null;
  }, [chartType, revenueApiData, selectedPeriod]);

  // Transform EBITDA API data to chart format
  const ebitdaChartData = useMemo(() => {
    if (chartType === 'ebidta' && ebitdaApiData) {
      return transformEbitdaChartData(ebitdaApiData, selectedPeriod);
    }
    return null;
  }, [chartType, ebitdaApiData, selectedPeriod]);

  // Transform return of capital API data to chart format
  const returnOfCapitalChartData = useMemo(() => {
    if (chartType === 'returnCapital' && returnOfCapitalApiData) {
      return transformReturnOfCapitalChartData(
        returnOfCapitalApiData,
        selectedPeriod
      );
    }
    return null;
  }, [chartType, returnOfCapitalApiData, selectedPeriod]);

  const sharesOutstandingChartData = useMemo(() => {
    if (chartType === 'share' && sharesOutstandingApiData) {
      return transformSharesOutstandingChartData(
        sharesOutstandingApiData,
        selectedPeriod
      );
    }
    return null;
  }, [chartType, sharesOutstandingApiData, selectedPeriod]);

  const ratiosChartData = useMemo(() => {
    if (chartType === 'ratio') {
      return transformRatiosChartData(
        ratiosApiData,
        selectedPeriod,
        ratioMetric
      );
    }
    return null;
  }, [chartType, ratiosApiData, selectedPeriod, ratioMetric]);

  const cashDebtChartData = useMemo(() => {
    if (chartType === 'cashDepth' && cashDebtApiData) {
      return transformCashDebtChartData(cashDebtApiData, selectedPeriod);
    }
    return null;
  }, [chartType, cashDebtApiData, selectedPeriod]);

  const freeCashFlowChartData = useMemo(() => {
    if (chartType === 'freeCashFlow' && freeCashFlowApiData) {
      const transformed = transformFreeCashFlowChartData(
        freeCashFlowApiData,
        selectedPeriod,
        freeCashFlowMetric
      );
      if (transformed) {
        return {
          currentValue: transformed.currentPrice,
          valueChange: transformed.priceChange,
          chartData: transformed.chartData.map((d) => ({
            quarter: d.month,
            value: d.price,
            label: d.month,
          })),
        };
      }
    }
    return null;
  }, [chartType, freeCashFlowApiData, selectedPeriod, freeCashFlowMetric]);

  const priceToEarningChartData = useMemo(() => {
    if (chartType === 'priceToEarning' && priceToEarningApiData) {
      return transformPriceToEarningChartData(
        priceToEarningApiData,
        selectedPeriod,
        priceToEarningMetric
      );
    }
    return null;
  }, [chartType, priceToEarningApiData, selectedPeriod, priceToEarningMetric]);

  const revenueBySegmentChartDataTransformed = useMemo(() => {
    if (chartType === 'revenueBySegment' && revenueBySegmentApiData) {
      return transformRevenueBySegmentChartData(
        revenueBySegmentApiData,
        selectedPeriod
      );
    }
    return null;
  }, [chartType, revenueBySegmentApiData, selectedPeriod]);

  const dividendChartData = useMemo(() => {
    if (chartType === 'dividend' && dividendApiData) {
      return transformDividendChartData(dividendApiData, selectedPeriod);
    }
    return null;
  }, [chartType, dividendApiData, selectedPeriod]);

  const fundingSourcesChartData = useMemo(() => {
    if (chartType === 'fundingSources' && fundingSourcesApiData) {
      return transformFundingSourcesChartData(fundingSourcesApiData, selectedPeriod);
    }
    return null;
  }, [chartType, fundingSourcesApiData, selectedPeriod]);

  // Merge refs from the active chart (used for in-view lazy loading)
  const mergedRef = useCallback(
    (node: Element | null) => {
      const refs: Array<(el: Element | null) => void> = [];
      if (chartType === 'valuation' && valuationRef) refs.push(valuationRef);
      if (chartType === 'income' && netIncomeRef) refs.push(netIncomeRef);
      if (chartType === 'eps' && epsRef) refs.push(epsRef);
      if (chartType === 'revenue' && revenueRef) refs.push(revenueRef);
      if (chartType === 'ebidta' && ebitdaRef) refs.push(ebitdaRef);
      if (chartType === 'returnCapital' && returnCapitalRef)
        refs.push(returnCapitalRef);
      if (chartType === 'share' && sharesOutstandingRef)
        refs.push(sharesOutstandingRef);
      if (chartType === 'cashDepth' && cashDebtRef) refs.push(cashDebtRef);
      if (chartType === 'ratio' && ratiosRef) refs.push(ratiosRef);
      if (chartType === 'freeCashFlow' && freeCashFlowRef)
        refs.push(freeCashFlowRef);
      if (chartType === 'priceToEarning' && priceToEarningRef)
        refs.push(priceToEarningRef);
      if (chartType === 'revenueBySegment' && revenueBySegmentRef)
        refs.push(revenueBySegmentRef);
      if (chartType === 'dividend' && dividendRef) refs.push(dividendRef);
      if (chartType === 'fundingSources' && fundingSourcesRef)
        refs.push(fundingSourcesRef);

      refs.forEach((refFn) => {
        if (typeof refFn === 'function') {
          refFn(node);
        }
      });
    },
    [
      chartType,
      valuationRef,
      netIncomeRef,
      epsRef,
      revenueRef,
      ebitdaRef,
      returnCapitalRef,
      sharesOutstandingRef,
      cashDebtRef,
      ratiosRef,
      freeCashFlowRef,
      priceToEarningRef,
      revenueBySegmentRef,
      dividendRef,
      fundingSourcesRef,
    ]
  );

  const config = chartConfigs[chartType];
  if (!config) {
    return null;
  }

  // Use provided data, transformed API data, or fall back to default mock data
  let rawData = data;

  // For valuation, price, income, eps, revenue, and EBITDA charts, prioritize transformed API data
  if (chartType === 'valuation') {
    rawData = valuationChartData
      ? (valuationChartData as PriceChartData)
      : isLoadingValuation
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'price') {
    rawData = priceChartData
      ? (priceChartData as PriceChartData)
      : isLoadingHistoricalPrice
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'income') {
    rawData = netIncomeChartData
      ? (netIncomeChartData as BarChartData)
      : isLoadingNetIncome
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'eps') {
    rawData = epsChartData
      ? (epsChartData as PriceChartData)
      : isLoadingEps
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'revenue') {
    rawData = revenueChartData
      ? (revenueChartData as BarChartData)
      : isLoadingRevenue
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'ebidta') {
    rawData = ebitdaChartData
      ? (ebitdaChartData as BarChartData)
      : isLoadingEbitda
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'returnCapital') {
    rawData = returnOfCapitalChartData
      ? (returnOfCapitalChartData as GroupedBarChartData)
      : isLoadingReturnOfCapital
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'share') {
    rawData = sharesOutstandingChartData
      ? (sharesOutstandingChartData as GroupedBarChartData)
      : isLoadingSharesOutstanding
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'cashDepth') {
    rawData = cashDebtChartData
      ? (cashDebtChartData as StackedBarChartData)
      : isLoadingCashDebt
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'ratio') {
    rawData = ratiosChartData
      ? (ratiosChartData as GroupedBarChartData)
      : isLoadingRatios
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'freeCashFlow') {
    rawData = freeCashFlowChartData
      ? (freeCashFlowChartData as BarChartData)
      : isLoadingFreeCashFlow
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'priceToEarning') {
    rawData = priceToEarningChartData
      ? (priceToEarningChartData as PriceChartData)
      : isLoadingPriceToEarning
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'dividend') {
    rawData = dividendChartData
      ? (dividendChartData as PriceChartData)
      : isLoadingDividend
        ? config.defaultData
        : config.defaultData;
  } else if (chartType === 'fundingSources') {
    rawData = fundingSourcesChartData
      ? (fundingSourcesChartData as CombinationChartData)
      : isLoadingFundingSources
        ? config.defaultData
        : config.defaultData;
  } else if (!rawData) {
    rawData = config.defaultData;
  }

  // Apply year range filter for charts in modal
  // For revenueBySegment, always show all data regardless of year selector
  const finalChartData =
    chartType === 'revenueBySegment'
      ? revenueBySegmentChartDataTransformed || rawData
      : (chartType === 'valuation' && valuationChartData && year) ||
        (chartType === 'price' && priceChartData && year) ||
        (chartType === 'eps' && epsChartData && year) ||
        (chartType === 'dividend' && dividendChartData && year) ||
        (chartType === 'priceToEarning' && priceToEarningChartData && year)
        ? filterChartDataByYearRange(rawData as PriceChartData, year)
        : (chartType === 'revenue' && revenueChartData && year) ||
          (chartType === 'ebidta' && ebitdaChartData && year) ||
          (chartType === 'income' && netIncomeChartData && year) ||
          (chartType === 'freeCashFlow' && freeCashFlowChartData && year)
          ? filterBarChartDataByYearRange(rawData as BarChartData, year)
          : (chartType === 'returnCapital' && returnOfCapitalChartData && year) ||
            (chartType === 'share' && sharesOutstandingChartData && year) ||
            (chartType === 'ratio' && ratiosChartData && year)
            ? filterGroupedBarChartDataByYearRange(
              rawData as GroupedBarChartData,
              year
            )
            : chartType === 'cashDepth' && cashDebtChartData && year
              ? filterStackedBarChartDataByYearRange(
                rawData as StackedBarChartData,
                year
              )
              : (chartType === 'valuation' && valuationChartData) ||
                (chartType === 'price' && priceChartData) ||
                (chartType === 'income' && netIncomeChartData) ||
                (chartType === 'eps' && epsChartData) ||
                (chartType === 'revenue' && revenueChartData) ||
                (chartType === 'ebidta' && ebitdaChartData) ||
                (chartType === 'returnCapital' && returnOfCapitalChartData) ||
                (chartType === 'share' && sharesOutstandingChartData) ||
                (chartType === 'cashDepth' && cashDebtChartData) ||
                (chartType === 'ratio' && ratiosChartData) ||
                (chartType === 'priceToEarning' && priceToEarningChartData) ||
                (chartType === 'freeCashFlow' && freeCashFlowChartData) ||
                (chartType === 'dividend' && dividendChartData) ||
                (chartType === 'fundingSources' && fundingSourcesChartData)
                ? rawData
                : year && 'years' in rawData && rawData.years?.[year]
                  ? { ...rawData, chartData: rawData.years[year] }
                  : rawData;

  // Render the appropriate base chart component
  const chartNode = (() => {
    switch (config.baseType) {
      case 'line':
        return (
          <BaseChart
            title={config.label}
            data={finalChartData as PriceChartData}
            color={config.color}
            currencyCode={
              ['ratio', 'priceToEarning', 'returnCapital', 'share'].includes(
                chartType
              )
                ? ''
                : currencyCode
            }
            yAxisDecimals={
              chartType === 'price'
                ? priceYAxisDecimals
                : chartType === 'eps'
                  ? 1
                  : chartType === 'priceToEarning' ||
                      chartType === 'dividend' ||
                      chartType === 'valuation'
                    ? 2
                    : 0
            }
            usePriceAxisScale={chartType === 'price'}
            headerPriceDecimals={chartType === 'price' ? priceDecimals : undefined}
            headerPercentDecimals={
              chartType === 'price' ? percentDecimals : undefined
            }
            showHeaderValues={chartType === 'price'}
            forceAllXAxisTicks={[
              'price',
              'priceToEarning',
              'eps',
              'dividend',
            ].includes(chartType)}
            xAxisLabelInterval={
              chartType === 'price' && selectedPeriod === 'Quarterly' ? 2 : 1
            }
            xAxisLabelRotation={
              ['price', 'priceToEarning', 'eps', 'dividend'].includes(chartType)
                ? -45
                : 0
            }
          />
        );
      case 'bar':
        return (
          <BaseBarCharts
            title={config.label}
            data={finalChartData as BarChartData}
            color={config.color}
            currencyCode={
              ['ratio', 'priceToEarning', 'returnCapital', 'share'].includes(
                chartType
              )
                ? ''
                : currencyCode
            }
            yAxisDecimals={
              chartType === 'revenue' && selectedPeriod === 'Annually' ? 1 : 0
            }
            showHeaderValues={false}
          />
        );
      case 'groupedBar':
        // Map metrics to specific colors to ensure consistency between grouped and single views
        const ratioMetricColors = {
          'gross margin': themeColors.lightBlue,
          'operating margin': themeColors.green,
          'profit margin': themeColors.warning,
          'return on capital employed': themeColors.red,
        };

        return (
          <BaseGroupedBarChart
            title={config.label}
            data={finalChartData as GroupedBarChartData}
            color={config.color}
            currencyCode={
              ['ratio', 'priceToEarning', 'returnCapital', 'share'].includes(
                chartType
              )
                ? ''
                : currencyCode
            }
            showHeaderValues={false}
            seriesColorMap={
              chartType === 'ratio' ? ratioMetricColors : undefined
            }
          />
        );
      case 'stackedBar':
        return (
          <BaseStackedBarChart
            title={config.label}
            data={finalChartData as StackedBarChartData}
            currencyCode={
              ['ratio', 'priceToEarning', 'returnCapital', 'share'].includes(
                chartType
              )
                ? ''
                : currencyCode
            }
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
      case 'combination':
        return (
          <BaseCombinationChart
            title={config.label}
            data={finalChartData as CombinationChartData}
            currencyCode={currencyCode}
          />
        );
      default:
        return null;
    }
  })();

  return <div ref={mergedRef}>{chartNode}</div>;
};

export default FundamentalChart;
