import { AxiosInstance } from 'axios';
import {
  getStocksFundamentalsValuation,
  getStocksFundamentalsCashflow,
  getStocksFundamentalsMarginGrowth,
  getStocksFundamentalsBalance,
  getStocksPriceTrendAnalysis,
  getStocksValuationTrendAnalysis,
  getStocksRevenueTrendAnalysis,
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
};

