import { AxiosInstance } from 'axios';
import {
  getPortfolioSectorWiseAllocation,
  getPortfolioNews,
  getPortfolioSummary,
  getMarketSummary,
  getPortfolioAlerts,
  getPortfolioUpcomingEarnings,
  getPortfolioBenchmarkDrawdownValueTrend,
  getPortfolioAiAnalysis,
  getMarketAiAnalysis,
  getPortfolioStocksEvents,
  getPortfolioStocksDetails,
  getUserStocksDetails,
  getStocksMetricsDetails,
  getIndustryAverageMetricValues,
  updatePortfolioStockQuantity,
  getStockFlags,
  getUserPortfolios,
  createPortfolio,
  getTickerSearch,
  getActiveMarkets,
} from './portfolio';
import { PORTFOLIO_QUERY_KEYS } from './query-constants';
import {
  UpdatePortfolioStockQuantityRequest,
  CreatePortfolioRequest,
} from '@ef-workspace/shared-utility';

export const portfolioQueries = {
  userPortfolios: (userId: number) => ({
    queryKey: ['user-portfolios', userId],
    queryFn: (apiClient: AxiosInstance) => getUserPortfolios(apiClient, userId),
  }),
  sectorWiseAllocation: (portfolioId: number, userId?: number) => ({
    queryKey: [
      ...PORTFOLIO_QUERY_KEYS.PORTFOLIO_SECTOR_WISE_ALLOCATION(portfolioId),
      userId ?? 0,
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioSectorWiseAllocation(apiClient, portfolioId),
  }),
  news: (portfolioId: number, limit?: number, offset?: number) => ({
    queryKey: [
      ...PORTFOLIO_QUERY_KEYS.PORTFOLIO_NEWS(portfolioId),
      limit,
      offset,
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioNews(apiClient, portfolioId, limit, offset),
  }),
  summary: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_SUMMARY(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioSummary(apiClient, portfolioId),
  }),
  marketSummary: (countryName: string) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.MARKET_SUMMARY(countryName),
    queryFn: (apiClient: AxiosInstance) =>
      getMarketSummary(apiClient, countryName),
  }),
  alerts: (portfolioId: number, limit?: number, offset?: number) => ({
    queryKey: [
      ...PORTFOLIO_QUERY_KEYS.PORTFOLIO_ALERTS(portfolioId),
      limit,
      offset,
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioAlerts(apiClient, portfolioId, limit, offset),
  }),
  upcomingEarnings: (
    portfolioId: number,
    sectors?: string[],
    sentiments?: string[]
  ) => ({
    queryKey: [
      ...PORTFOLIO_QUERY_KEYS.PORTFOLIO_UPCOMING_EARNINGS(portfolioId),
      (sectors || []).join('|'),
      (sentiments || []).join('|'),
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioUpcomingEarnings(apiClient, portfolioId, sectors, sentiments),
  }),
  benchmarkDrawdownTrend: (
    portfolioId: number,
    days: number = 90,
    userId?: number
  ) => ({
    queryKey: [
      ...PORTFOLIO_QUERY_KEYS.PORTFOLIO_BENCHMARK_DRAWDOWN_TREND(portfolioId),
      days,
      userId ?? 0,
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioBenchmarkDrawdownValueTrend(apiClient, portfolioId, days),
  }),
  aiAnalysis: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_AI_ANALYSIS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioAiAnalysis(apiClient, portfolioId),
  }),
  marketAiAnalysis: (marketName: string) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.MARKET_AI_ANALYSIS(marketName),
    queryFn: (apiClient: AxiosInstance) =>
      getMarketAiAnalysis(apiClient, marketName),
  }),
  stocksEvents: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_STOCKS_EVENTS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioStocksEvents(apiClient, portfolioId),
  }),
  stocksDetails: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_STOCKS_DETAILS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioStocksDetails(apiClient, portfolioId),
  }),
  stocksDetailsUser: (country?: string) => ({
    queryKey: [...PORTFOLIO_QUERY_KEYS.USER_STOCKS_DETAILS(), country],
    queryFn: (apiClient: AxiosInstance) => getUserStocksDetails(apiClient, country),
  }),
  stocksMetricsDetails: (stockId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.STOCKS_METRICS_DETAILS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksMetricsDetails(apiClient, stockId),
  }),
  industryAverageMetricValues: (sector: string) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.INDUSTRY_AVERAGE_METRIC_VALUES(sector),
    queryFn: (apiClient: AxiosInstance) =>
      getIndustryAverageMetricValues(apiClient, sector),
  }),
  updateStockQuantity: (
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.UPDATE_PORTFOLIO_STOCK_QUANTITY(
      portfolioId,
      stockId
    ),
    queryFn: (apiClient: AxiosInstance) =>
      updatePortfolioStockQuantity(apiClient, portfolioId, stockId, updateRequest),
  }),
  stockFlags: (stockId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.STOCKS_FLAGS(stockId),
    queryFn: (apiClient: AxiosInstance) => getStockFlags(apiClient, stockId),
  }),
  createPortfolio: (request: CreatePortfolioRequest) => ({
    queryKey: ['create-portfolio'],
    mutationFn: (apiClient: AxiosInstance) => createPortfolio(apiClient, request),
  }),
  tickerSearch: (query?: string, limit?: number, offset?: number) => ({
    queryKey: [...PORTFOLIO_QUERY_KEYS.TICKER_SEARCH(), query, limit, offset],
    queryFn: (apiClient: AxiosInstance) => getTickerSearch(apiClient, query, limit, offset),
  }),
  activeMarkets: (userId: number) => ({
    queryKey: ['portfolio', 'active-markets', userId],
    queryFn: (apiClient: AxiosInstance) => getActiveMarkets(apiClient, userId),
  }),
};
