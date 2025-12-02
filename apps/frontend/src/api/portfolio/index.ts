import { AxiosInstance } from 'axios';
import {
  getPortfolioSectorWiseAllocation,
  getPortfolioNews,
  getPortfolioSummary,
  getPortfolioAlerts,
  getPortfolioUpcomingEarnings,
  getPortfolioBenchmarkDrawdownValueTrend,
  getPortfolioAiAnalysis,
  getPortfolioStocksEvents,
  getPortfolioStocksDetails,
  getPortfolioStocksMetricsDetails,
  getIndustryAverageMetricValues,
} from './portfolio';
import { PORTFOLIO_QUERY_KEYS } from './query-constants';

export const portfolioQueries = {
  sectorWiseAllocation: (portfolioId: number) => ({
    queryKey:
      PORTFOLIO_QUERY_KEYS.PORTFOLIO_SECTOR_WISE_ALLOCATION(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioSectorWiseAllocation(apiClient, portfolioId),
  }),
  news: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_NEWS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioNews(apiClient, portfolioId),
  }),
  summary: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_SUMMARY(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioSummary(apiClient, portfolioId),
  }),
  alerts: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_ALERTS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioAlerts(apiClient, portfolioId),
  }),
  upcomingEarnings: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_UPCOMING_EARNINGS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioUpcomingEarnings(apiClient, portfolioId),
  }),
  benchmarkDrawdownTrend: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_BENCHMARK_DRAWDOWN_TREND(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioBenchmarkDrawdownValueTrend(apiClient, portfolioId),
  }),
  aiAnalysis: (portfolioId: number) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_AI_ANALYSIS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioAiAnalysis(apiClient, portfolioId),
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
  stocksMetricsDetails: (portfolioId: number) => ({
    queryKey:
      PORTFOLIO_QUERY_KEYS.PORTFOLIO_STOCKS_METRICS_DETAILS(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioStocksMetricsDetails(apiClient, portfolioId),
  }),
  industryAverageMetricValues: (sector: string) => ({
    queryKey: PORTFOLIO_QUERY_KEYS.INDUSTRY_AVERAGE_METRIC_VALUES(sector),
    queryFn: (apiClient: AxiosInstance) =>
      getIndustryAverageMetricValues(apiClient, sector),
  }),
};
