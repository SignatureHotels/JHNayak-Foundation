/** Dedupe, trim, sort — stable query keys and request args for by-symbol insights APIs. */
export const normalizeInsightsSymbolList = (symbols: string[]): string[] =>
  [...new Set(symbols.map((s) => s.trim()).filter(Boolean))].sort();

export const INSIGHTS_QUERY_KEYS = {
  STOCKS_INDICATORS: (stockId: number) => [
    'insights',
    'stocks-indicators',
    stockId,
  ],
  INSTRUMENT_PRICES: (instrumentId: number) => [
    'insights',
    'instrument-prices',
    instrumentId,
  ],
  FOREX_RATES: () => [
    'insights',
    'forex-rates',
  ],
  BENCHMARK_HISTORY: (benchmarkId: number) => [
    'insights',
    'benchmark-history',
    benchmarkId,
  ],
  INSTRUMENT_CORRELATION_MATRIX_LATEST: (ticker?: string) => [
    'insights',
    'instrument-correlation-matrix-latest',
    ticker || 'all',
  ],
  STOCK_VS_BENCHMARK_VOLATILITY: (stockId: number) => [
    'insights',
    'stock-vs-benchmark-volatility',
    stockId,
  ],
  STOCKS_UPCOMING_EVENTS: (stockId: number) => [
    'insights',
    'stocks-upcoming-events',
    stockId,
  ],
  STOCKS_DRIVER_ANALYSIS: (stockId: number) => [
    'insights',
    'stocks-driver-analysis',
    stockId,
  ],
  STOCKS_INSIGHTS_AI_SUMMARY: (stockId: number) => [
    'insights',
    'stocks-insights-ai-summary',
    stockId,
  ],
  STOCKS_DETAILS: (ticker: string) => [
    'insights',
    'stocks-details',
    ticker,
  ],
  STOCKS_EVENTS: (stockId: number) => [
    'insights',
    'stocks-events',
    stockId,
  ],
  STOCK_CAUSALITY_NEWS_FEED: (
    stockId: number,
    limit?: number,
    offset?: number,
    tab?: string,
    startDate?: string,
    endDate?: string,
    includeTotal?: boolean
  ) => [
      'insights',
      'stock-causality-news-feed',
      stockId,
      limit ?? 'default',
      offset ?? 0,
      tab ?? 'direct',
      startDate ?? '',
      endDate ?? '',
      includeTotal ?? true,
    ],
  STOCK_CHART_METADATA: (ticker: string) => [
    'insights',
    'stock-chart-metadata',
    ticker,
  ],
  REALTIME_PRICES: (symbols: string[]) => [
    'insights',
    'realtime-prices',
    ...symbols,
  ],
  HISTORICAL_PRICE_EOD: (symbols: string[], days?: number) => [
    'insights',
    'historical-price-eod',
    ...symbols,
    days || 'all',
  ],
  EXCHANGE_MARKET_HOURS: () => ['insights', 'exchange-market-hours'],
  STOCKS_PRICE_VOLATILITY: (stockId: number, period?: string) => [
    'insights',
    'stocks-price-volatility',
    stockId,
    period || 'all',
  ],
  INSTRUMENT_PRICE_VOLATILITY: (
    instrumentId: number,
    period?: string
  ) => [
      'insights',
      'instrument-price-volatility',
      instrumentId,
      period || 'all',
    ],
  STOCKS_ALERTS: (stockId: number, limit?: number, offset?: number) => [
    'insights',
    'stocks-alerts',
    stockId,
    limit,
    offset,
  ],
  STOCKS_NEWS: (stockId: number, limit?: number, offset?: number) => [
    'insights',
    'stocks-news',
    stockId,
    limit,
    offset,
  ],
  TECHNICAL_INDICATOR_RSI: (symbol: string, timeframe?: string, period?: number) => [
    'insights',
    'technical-indicator-rsi',
    symbol,
    timeframe,
    period,
  ],
};
