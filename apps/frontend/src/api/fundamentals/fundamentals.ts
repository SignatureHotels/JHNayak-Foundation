import { AxiosInstance } from 'axios';
import {
  StocksFundamentalsValuation,
  StocksFundamentalsCashflow,
  StocksFundamentalsMarginGrowth,
  StocksFundamentalsBalance,
  StocksPriceTrendAnalysis,
  StocksValuationTrendAnalysis,
  StocksRevenueTrendAnalysis,
  StocksSharesOutstandingTrendAnalysis,
  StocksRatiosTrendAnalysis,
  StocksDividendTrendAnalysis,
  StocksEarningsOutlook,
  CompanyInsiderTrading,
  CompanyProfile,
  StocksFundamentalsAiAnalysis,
  StocksPriceToEarningTrendAnalysis,
  StocksRevenueBySegmentTrendAnalysis,
  StocksFreeCashFlowTrendAnalysis,
  StocksEbitdaTrendAnalysis,
  StocksNetIncomeTrendAnalysis,
  StocksEpsTrendAnalysis,
  StocksCashDebtTrendAnalysis,
  StocksReturnOfCapitalTrendAnalysis,
  StocksPriceDataLatest,
} from '@ef-workspace/shared-utility';

export const getStocksFundamentalsValuation = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsValuation[]> => {
  const response = await apiClient.get<StocksFundamentalsValuation[]>(
    `/api/fundamentals/valuation/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsCashflow = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsCashflow[]> => {
  const response = await apiClient.get<StocksFundamentalsCashflow[]>(
    `/api/fundamentals/cashflow/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsMarginGrowth = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsMarginGrowth[]> => {
  const response = await apiClient.get<StocksFundamentalsMarginGrowth[]>(
    `/api/fundamentals/margin-growth/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsBalance = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsBalance[]> => {
  const response = await apiClient.get<StocksFundamentalsBalance[]>(
    `/api/fundamentals/balance/${stockId}`
  );
  return response.data;
};

export const getStocksPriceTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksPriceTrendAnalysis[]> => {
  const response = await apiClient.get<StocksPriceTrendAnalysis[]>(
    `/api/fundamentals/price-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksValuationTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksValuationTrendAnalysis[]> => {
  const response = await apiClient.get<StocksValuationTrendAnalysis[]>(
    `/api/fundamentals/valuation-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksRevenueTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksRevenueTrendAnalysis[]> => {
  const response = await apiClient.get<StocksRevenueTrendAnalysis[]>(
    `/api/fundamentals/revenue-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksSharesOutstandingTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksSharesOutstandingTrendAnalysis[]> => {
  const response = await apiClient.get<StocksSharesOutstandingTrendAnalysis[]>(
    `/api/fundamentals/shares-outstanding-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksRatiosTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number,
  metricType?: string
): Promise<StocksRatiosTrendAnalysis[]> => {
  const response = await apiClient.get<StocksRatiosTrendAnalysis[]>(
    `/api/fundamentals/ratios-trend-analysis/${stockId}`,
    {
      params: metricType ? { metricType } : undefined,
    }
  );
  return response.data;
};

export const getStocksDividendTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksDividendTrendAnalysis[]> => {
  const response = await apiClient.get<StocksDividendTrendAnalysis[]>(
    `/api/fundamentals/dividend-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksEarningsOutlook = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksEarningsOutlook[]> => {
  const response = await apiClient.get<StocksEarningsOutlook[]>(
    `/api/fundamentals/earnings-outlook/${stockId}`
  );
  return response.data;
};

export const getCompanyInsiderTrading = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<CompanyInsiderTrading[]> => {
  const response = await apiClient.get<CompanyInsiderTrading[]>(
    `/api/fundamentals/insider-trading/${stockId}`
  );
  return response.data;
};

export const getCompanyProfile = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<CompanyProfile | null> => {
  const response = await apiClient.get<CompanyProfile | null>(
    `/api/fundamentals/company-profile/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsAiAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsAiAnalysis[]> => {
  const response = await apiClient.get<StocksFundamentalsAiAnalysis[]>(
    `/api/fundamentals/ai-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksPriceToEarningTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number,
  metricType?: string
): Promise<StocksPriceToEarningTrendAnalysis[]> => {
  const response = await apiClient.get<StocksPriceToEarningTrendAnalysis[]>(
    `/api/fundamentals/price-to-earning-trend-analysis/${stockId}`,
    {
      params: metricType ? { metricType } : undefined,
    }
  );
  return response.data;
};

export const getStocksRevenueBySegmentTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksRevenueBySegmentTrendAnalysis[]> => {
  const response = await apiClient.get<StocksRevenueBySegmentTrendAnalysis[]>(
    `/api/fundamentals/revenue-by-segment-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksFreeCashFlowTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number,
  metricType?: string
): Promise<StocksFreeCashFlowTrendAnalysis[]> => {
  const response = await apiClient.get<StocksFreeCashFlowTrendAnalysis[]>(
    `/api/fundamentals/free-cash-flow-trend-analysis/${stockId}`,
    {
      params: metricType ? { metricType } : undefined,
    }
  );
  return response.data;
};

export const getStocksEbitdaTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksEbitdaTrendAnalysis[]> => {
  const response = await apiClient.get<StocksEbitdaTrendAnalysis[]>(
    `/api/fundamentals/ebitda-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksNetIncomeTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksNetIncomeTrendAnalysis[]> => {
  const response = await apiClient.get<StocksNetIncomeTrendAnalysis[]>(
    `/api/fundamentals/net-income-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksEpsTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksEpsTrendAnalysis[]> => {
  const response = await apiClient.get<StocksEpsTrendAnalysis[]>(
    `/api/fundamentals/eps-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksCashDebtTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksCashDebtTrendAnalysis[]> => {
  const response = await apiClient.get<StocksCashDebtTrendAnalysis[]>(
    `/api/fundamentals/cash-debt-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksReturnOfCapitalTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksReturnOfCapitalTrendAnalysis[]> => {
  const response = await apiClient.get<StocksReturnOfCapitalTrendAnalysis[]>(
    `/api/fundamentals/return-of-capital-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksPriceDataLatest = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksPriceDataLatest | null> => {
  const response = await apiClient.get<StocksPriceDataLatest | null>(
    `/api/fundamentals/price-data-latest/${stockId}`
  );
  return response.data;
};

