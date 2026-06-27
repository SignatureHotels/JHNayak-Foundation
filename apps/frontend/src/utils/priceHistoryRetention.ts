/** Matches `stocks_price_data` DB retention — longer ranges use FMP historical EOD. */
export const STOCKS_PRICE_DATA_RETENTION_DAYS = 90;

export function shouldFetchDbPriceHistory(lookbackDays: number): boolean {
  return lookbackDays <= STOCKS_PRICE_DATA_RETENTION_DAYS;
}

/** Display-window days per insights chart timeframe (not EOD fetch buffer). */
export const INSIGHTS_TIMEFRAME_LOOKBACK_DAYS: Record<
  'today' | '1w' | '1m' | '2m' | '6m' | '1y' | '5y' | '10y',
  number
> = {
  today: 14,
  '1w': 7,
  '1m': 30,
  '2m': 60,
  '6m': 180,
  '1y': 365,
  '5y': 1825,
  '10y': 3650,
};

export function insightsTimeframeLookbackDays(
  timeframe: keyof typeof INSIGHTS_TIMEFRAME_LOOKBACK_DAYS
): number {
  return INSIGHTS_TIMEFRAME_LOOKBACK_DAYS[timeframe];
}
