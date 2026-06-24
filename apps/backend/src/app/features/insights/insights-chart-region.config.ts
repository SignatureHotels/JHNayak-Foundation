/**
 * Region rules for insights chart metadata (benchmark, currency, forex overlays).
 * Matched by ticker suffix — first matching rule wins.
 */

export type ChartRegionRule = {
  suffixes: readonly string[];
  benchmark: string;
  localCurrency: string;
  forexPairs: readonly [string, string];
};

export const DEFAULT_CHART_REGION = {
  benchmark: '^GSPC',
  localCurrency: 'USD',
} as const;

/** Ordered list: more specific suffix groups should appear before broader ones if added later. */
export const CHART_REGION_SUFFIX_RULES: readonly ChartRegionRule[] = [
  {
    suffixes: ['.HK'],
    benchmark: '^HSI',
    localCurrency: 'HKD',
    forexPairs: ['HKDUSD', 'USDHKD'],
  },
  {
    suffixes: ['.KS'],
    benchmark: '^KS11',
    localCurrency: 'KRW',
    forexPairs: ['KRWUSD', 'USDKRW'],
  },
  {
    suffixes: ['.T', '.JP'],
    benchmark: '^N225',
    localCurrency: 'JPY',
    forexPairs: ['JPYUSD', 'USDJPY'],
  },
  {
    suffixes: ['.AX', '.AU'],
    benchmark: '^AXJO',
    localCurrency: 'AUD',
    forexPairs: ['AUDUSD', 'USDAUD'],
  },
  {
    suffixes: ['.NS'],
    benchmark: '^NSEI',
    localCurrency: 'INR',
    forexPairs: ['INRUSD', 'USDINR'],
  },
  {
    suffixes: ['.BO'],
    benchmark: '^BSESN',
    localCurrency: 'INR',
    forexPairs: ['INRUSD', 'USDINR'],
  },
  {
    suffixes: ['.ST'],
    benchmark: '^OMX',
    localCurrency: 'SEK',
    forexPairs: ['SEKUSD', 'USDSEK'],
  },
  {
    suffixes: ['.DE'],
    benchmark: '^GDAXI',
    localCurrency: 'EUR',
    forexPairs: ['EURUSD', 'USDEUR'],
  },
  {
    suffixes: ['.GB', '.L'],
    benchmark: '^FTSE',
    localCurrency: 'GBP',
    forexPairs: ['GBPUSD', 'USDGBP'],
  },
];

export type ResolvedChartRegion = {
  benchmark: string;
  localCurrency: string;
  forexPairs: string[];
};

function buildDefaultForexPairs(localCurrency: string): string[] {
  if (localCurrency === 'USD') {
    return ['EURUSD', 'USDEUR'];
  }
  return [`${localCurrency}USD`, `USD${localCurrency}`];
}

function findChartRegionRule(symbol: string): ChartRegionRule | undefined {
  const upper = symbol.toUpperCase();
  return CHART_REGION_SUFFIX_RULES.find((rule) =>
    rule.suffixes.some((suffix) => upper.endsWith(suffix))
  );
}

/**
 * Resolve benchmark, local currency, and forex pairs from a listing/catalog ticker suffix.
 * DB `local_currency` takes precedence when present.
 */
export function resolveChartRegionFromSymbol(
  symbol: string,
  dbLocalCurrency?: string | null
): ResolvedChartRegion {
  const rule = findChartRegionRule(symbol);

  if (rule) {
    return {
      benchmark: rule.benchmark,
      localCurrency: dbLocalCurrency?.trim() || rule.localCurrency,
      forexPairs: [...rule.forexPairs],
    };
  }

  const localCurrency =
    dbLocalCurrency?.trim() || DEFAULT_CHART_REGION.localCurrency;

  return {
    benchmark: DEFAULT_CHART_REGION.benchmark,
    localCurrency,
    forexPairs: buildDefaultForexPairs(localCurrency),
  };
}
