export const PORTFOLIO_QUERY_KEYS = {
  PORTFOLIO_NEWS: (portfolioId: number) => ['portfolio', 'news', portfolioId],
  PORTFOLIO_SECTOR_WISE_ALLOCATION: (portfolioId: number) => [
    'portfolio',
    'sector-wise-allocation',
    portfolioId,
  ],
  PORTFOLIO_SUMMARY: (portfolioId: number) => [
    'portfolio',
    'summary',
    portfolioId,
  ],
  MARKET_SUMMARY: (countryName: string) => [
    'portfolio',
    'market-summary',
    countryName,
  ],
  PORTFOLIO_ALERTS: (portfolioId: number) => [
    'portfolio',
    'alerts',
    portfolioId,
  ],
  PORTFOLIO_UPCOMING_EARNINGS: (portfolioId: number) => [
    'portfolio',
    'upcoming-earnings',
    portfolioId,
  ],
  PORTFOLIO_BENCHMARK_DRAWDOWN_TREND: (portfolioId: number) => [
    'portfolio',
    'benchmark-drawdown-trend',
    portfolioId,
  ],
  PORTFOLIO_AI_ANALYSIS: (portfolioId: number) => [
    'portfolio',
    'ai-analysis',
    portfolioId,
  ],
  MARKET_AI_ANALYSIS: (marketName: string) => [
    'portfolio',
    'market-ai-analysis',
    marketName,
  ],
  PORTFOLIO_STOCKS_EVENTS: (portfolioId: number) => [
    'portfolio',
    'stocks-events',
    portfolioId,
  ],
  PORTFOLIO_STOCKS_DETAILS: (portfolioId: number) => [
    'portfolio',
    'stocks-details',
    portfolioId,
  ],
  USER_STOCKS_DETAILS: () => ['portfolio', 'user-stocks-details'],
  STOCKS_METRICS_DETAILS: (stockId: number) => [
    'portfolio',
    'stocks-metrics-details',
    stockId,
  ],
  INDUSTRY_AVERAGE_METRIC_VALUES: (sector: string) => [
    'portfolio',
    'industry-average-metrics',
    sector,
  ],
  UPDATE_PORTFOLIO_STOCK_QUANTITY: (
    portfolioId: number,
    stockId: number
  ) => [
      'portfolio',
      'update-stock-quantity',
      portfolioId,
      portfolioId,
      stockId,
    ],
  STOCKS_FLAGS: (stockId: number) => ['portfolio', 'stocks-flags', stockId],
  TICKER_SEARCH: () => ['portfolio', 'ticker-search'],
  INGESTION_JOBS: (limit: number) => ['portfolio', 'ingestion-jobs', limit],
};
