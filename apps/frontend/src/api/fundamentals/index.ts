import { AxiosInstance } from 'axios';
import {
  getStocksFundamentalsValuation,
  getStocksFundamentalsCashflow,
  getStocksFundamentalsMarginGrowth,
  getStocksFundamentalsBalance,
  getStocksPriceTrendAnalysis,
  getStocksValuationTrendAnalysis,
  getStocksRevenueTrendAnalysis,
  getStocksSharesOutstandingTrendAnalysis,
  getStocksRatiosTrendAnalysis,
  getStocksDividendTrendAnalysis,
  getStocksEarningsOutlook,
  getCompanyInsiderTrading,
  getCompanyProfile,
  getStocksFundamentalsAiAnalysis,
  getStocksPriceToEarningTrendAnalysis,
  getStocksRevenueBySegmentTrendAnalysis,
  getStocksFreeCashFlowTrendAnalysis,
  getStocksEbitdaTrendAnalysis,
  getStocksNetIncomeTrendAnalysis,
  getStocksEpsTrendAnalysis,
  getStocksCashDebtTrendAnalysis,
  getStocksReturnOfCapitalTrendAnalysis,
  getStocksPriceDataLatest,
  getStocksFundingSourcesAnalysis,
} from './fundamentals';
import { FUNDAMENTALS_QUERY_KEYS } from './query-constants';

export const fundamentalsQueries = {
  valuation: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDAMENTALS_VALUATION(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundamentalsValuation(apiClient, stockId),
  }),
  cashflow: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDAMENTALS_CASHFLOW(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundamentalsCashflow(apiClient, stockId),
  }),
  marginGrowth: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDAMENTALS_MARGIN_GROWTH(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundamentalsMarginGrowth(apiClient, stockId),
  }),
  balance: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDAMENTALS_BALANCE(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundamentalsBalance(apiClient, stockId),
  }),
  priceTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_PRICE_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceTrendAnalysis(apiClient, stockId),
  }),
  valuationTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_VALUATION_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksValuationTrendAnalysis(apiClient, stockId),
  }),
  revenueTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_REVENUE_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksRevenueTrendAnalysis(apiClient, stockId),
  }),
  sharesOutstandingTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_SHARES_OUTSTANDING_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksSharesOutstandingTrendAnalysis(apiClient, stockId),
  }),
  ratiosTrendAnalysis: (stockId: number, metricType?: string) => ({
    queryKey: [
      ...FUNDAMENTALS_QUERY_KEYS.STOCKS_RATIOS_TREND_ANALYSIS(stockId),
      metricType || 'all',
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getStocksRatiosTrendAnalysis(apiClient, stockId, metricType),
  }),
  dividendTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_DIVIDEND_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksDividendTrendAnalysis(apiClient, stockId),
  }),
  earningsOutlook: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_EARNINGS_OUTLOOK(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksEarningsOutlook(apiClient, stockId),
  }),
  insiderTrading: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.COMPANY_INSIDER_TRADING(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getCompanyInsiderTrading(apiClient, stockId),
  }),
  companyProfile: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.COMPANY_PROFILE(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getCompanyProfile(apiClient, stockId),
  }),
  aiAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDAMENTALS_AI_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundamentalsAiAnalysis(apiClient, stockId),
  }),
  priceToEarningTrendAnalysis: (stockId: number, metricType?: string) => ({
    queryKey: [
      ...FUNDAMENTALS_QUERY_KEYS.STOCKS_PRICE_TO_EARNING_TREND_ANALYSIS(stockId),
      metricType || 'all',
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceToEarningTrendAnalysis(apiClient, stockId, metricType),
  }),
  revenueBySegmentTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_REVENUE_BY_SEGMENT_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksRevenueBySegmentTrendAnalysis(apiClient, stockId),
  }),
  freeCashFlowTrendAnalysis: (stockId: number, metricType?: string) => ({
    queryKey: [
      ...FUNDAMENTALS_QUERY_KEYS.STOCKS_FREE_CASH_FLOW_TREND_ANALYSIS(stockId),
      metricType || 'all',
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFreeCashFlowTrendAnalysis(apiClient, stockId, metricType),
  }),
  ebitdaTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_EBITDA_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksEbitdaTrendAnalysis(apiClient, stockId),
  }),
  netIncomeTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_NET_INCOME_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksNetIncomeTrendAnalysis(apiClient, stockId),
  }),
  epsTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_EPS_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksEpsTrendAnalysis(apiClient, stockId),
  }),
  cashDebtTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_CASH_DEBT_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksCashDebtTrendAnalysis(apiClient, stockId),
  }),
  returnOfCapitalTrendAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_RETURN_OF_CAPITAL_TREND_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksReturnOfCapitalTrendAnalysis(apiClient, stockId),
  }),
  priceDataLatest: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_PRICE_DATA_LATEST(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceDataLatest(apiClient, stockId),
  }),
  fundingSourcesAnalysis: (stockId: number) => ({
    queryKey: FUNDAMENTALS_QUERY_KEYS.STOCKS_FUNDING_SOURCES_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksFundingSourcesAnalysis(apiClient, stockId),
  }),
};

