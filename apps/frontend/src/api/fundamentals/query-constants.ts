export const FUNDAMENTALS_QUERY_KEYS = {
  STOCKS_FUNDAMENTALS_VALUATION: (stockId: number) => [
    'fundamentals',
    'valuation',
    stockId,
  ],
  STOCKS_FUNDAMENTALS_CASHFLOW: (stockId: number) => [
    'fundamentals',
    'cashflow',
    stockId,
  ],
  STOCKS_FUNDAMENTALS_MARGIN_GROWTH: (stockId: number) => [
    'fundamentals',
    'margin-growth',
    stockId,
  ],
  STOCKS_FUNDAMENTALS_BALANCE: (stockId: number) => [
    'fundamentals',
    'balance',
    stockId,
  ],
  STOCKS_PRICE_TREND_ANALYSIS: (stockId: number) => [
    'fundamentals',
    'price-trend-analysis',
    stockId,
  ],
  STOCKS_VALUATION_TREND_ANALYSIS: (stockId: number) => [
    'fundamentals',
    'valuation-trend-analysis',
    stockId,
  ],
  STOCKS_REVENUE_TREND_ANALYSIS: (stockId: number) => [
    'fundamentals',
    'revenue-trend-analysis',
    stockId,
  ],
};

