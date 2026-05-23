export const normalizeTickerKey = (s: string) => s.trim().toUpperCase();

/** Row shape used to resolve a CSV ticker to a market (e.g. global watchlist). */
export type WatchlistMarketRow = {
  ticker?: string | null;
  canonical_ticker?: string | null;
  company_name?: string | null;
  country_name?: string | null;
  country_name_display?: string | null;
  catalog_id?: string | null;
};

/**
 * Only **Global** in assignments means unrestricted market visibility.
 * An empty array is **not** treated as full access (that was true only while markets were loading
 * and caused external ticker-search rows to bypass filtering).
 */
export function hasFullMarketAccess(userMarkets: string[]): boolean {
  return userMarkets.includes('Global');
}

/**
 * While `GET /users/:id/markets` has not completed, the global watchlist is already scoped on the
 * server — skip redundant client filtering so the dropdown is not blank during load.
 */
export function skipClientMarketFilterWhileAssignmentsLoading(
  assignmentsQuerySuccess: boolean
): boolean {
  return !assignmentsQuerySuccess;
}

/**
 * For restricted users, a stock is allowed only when its country is listed.
 * Unknown / empty country is treated as not allowed (fail closed for CSV and guardrails).
 */
export function isCountryAllowedForUserMarkets(
  country: string | undefined | null,
  userMarkets: string[]
): boolean {
  if (hasFullMarketAccess(userMarkets)) return true;
  if (!country || !country.trim()) return false;
  return userMarkets.includes(country);
}

/** Country fields on watchlist rows or ticker search rows. */
export function countryLabelFromRow(row: {
  country_name_display?: string | null;
  country_name?: string | null;
  country?: string | null;
} | null | undefined): string | undefined {
  if (!row) return undefined;
  const c =
    row.country_name_display || row.country_name || row.country || '';
  const t = c.trim();
  return t || undefined;
}

/**
 * Resolve display country for a ticker using watchlist first, then ticker search rows.
 */
export function resolveCountryForTickerKey(
  key: string,
  watchlistRows: WatchlistMarketRow[],
  searchRows: ReadonlyArray<{
    canonical_ticker?: string | null;
    ticker?: string | null;
    symbol?: string | null;
    country_name_display?: string | null;
    country_name?: string | null;
    country?: string | null;
  }>
): string | undefined {
  const nk = normalizeTickerKey(key);
  const wl = watchlistRows.find(
    (s) =>
      normalizeTickerKey(s.ticker || '') === nk ||
      normalizeTickerKey(s.canonical_ticker || '') === nk
  );
  const fromWl = countryLabelFromRow(wl ?? undefined);
  if (fromWl) return fromWl;
  const s = searchRows.find((row) => {
    const displayTicker =
      row.canonical_ticker || row.ticker || row.symbol || '';
    const rt = row.ticker || row.symbol || '';
    return (
      normalizeTickerKey(displayTicker) === nk ||
      normalizeTickerKey(rt || '') === nk
    );
  });
  return countryLabelFromRow(s ?? undefined);
}

/**
 * When a symbol is already held (or duplicate) but the user's markets exclude that country,
 * prefer this message over generic "already in portfolio" copy.
 */
export function marketDenialMessageForCountry(
  userMarkets: string[],
  country: string | undefined
): string | null {
  if (hasFullMarketAccess(userMarkets)) return null;
  if (country && !isCountryAllowedForUserMarkets(country, userMarkets)) {
    return `You don't have access to add stocks from this market (${country}).`;
  }
  return null;
}

export type CsvTickerMarketClass =
  | { kind: 'authorized' }
  | { kind: 'rejected_market'; countryLabel: string }
  | { kind: 'unverified' };

/**
 * Classifies a raw CSV ticker for restricted users using watchlist metadata only.
 * Full-access users always get `authorized` (caller still dedupes holdings, etc.).
 */
export function classifyCsvTickerMarketAccess(
  ticker: string,
  userMarkets: string[],
  watchlistRows: WatchlistMarketRow[]
): CsvTickerMarketClass {
  if (hasFullMarketAccess(userMarkets)) {
    return { kind: 'authorized' };
  }
  const nk = normalizeTickerKey(ticker);
  const row = watchlistRows.find(
    (s) =>
      normalizeTickerKey(s.ticker || '') === nk ||
      normalizeTickerKey(s.canonical_ticker || '') === nk
  );
  if (!row) {
    return { kind: 'unverified' };
  }
  const country =
    row.country_name_display || row.country_name || '';
  if (!isCountryAllowedForUserMarkets(country || undefined, userMarkets)) {
    return {
      kind: 'rejected_market',
      countryLabel: country || 'unknown market',
    };
  }
  return { kind: 'authorized' };
}

/** Symbols already held in the portfolio (matches either ingest ticker or canonical_ticker). */
export function buildPortfolioSymbolSet(
  rows: { ticker: string; canonical_ticker: string | null }[]
): Set<string> {
  const set = new Set<string>();
  for (const r of rows) {
    if (r.ticker) set.add(normalizeTickerKey(r.ticker));
    if (r.canonical_ticker) set.add(normalizeTickerKey(r.canonical_ticker));
  }
  return set;
}

export function isHeldInPortfolio(
  ticker: string,
  canonicalTicker: string,
  portfolioSymbols: Set<string>
): boolean {
  const t = normalizeTickerKey(ticker || '');
  const c = normalizeTickerKey(canonicalTicker || ticker || '');
  if (t && portfolioSymbols.has(t)) return true;
  if (c && portfolioSymbols.has(c)) return true;
  return false;
}

/** Part before the first ".", e.g. `INFY` from `INFY.NS` (uppercased). */
export function tickerBaseKey(s: string): string {
  const n = normalizeTickerKey(s);
  const i = n.indexOf('.');
  return i >= 0 ? n.slice(0, i) : n;
}

/**
 * Treats a resolved CSV/search row as already held if it matches a portfolio symbol, or
 * if it is the same equity under a different listing suffix (e.g. `INFY.IN` vs `INFY.NS`).
 */
export function isResolvedRowAlreadyInPortfolio(
  ticker: string,
  canonicalTicker: string,
  portfolioSymbols: Set<string>
): boolean {
  if (isHeldInPortfolio(ticker, canonicalTicker, portfolioSymbols)) {
    return true;
  }
  const rowBases = new Set<string>();
  const t = normalizeTickerKey(ticker || '');
  const c = normalizeTickerKey(canonicalTicker || '');
  if (t) rowBases.add(tickerBaseKey(t));
  if (c) rowBases.add(tickerBaseKey(c));
  for (const held of portfolioSymbols) {
    if (!held) continue;
    const hb = tickerBaseKey(held);
    if (hb.length < 1) continue;
    if (rowBases.has(hb)) return true;
  }
  return false;
}

/** True when any selected row matches a symbol in `symbolSet` (e.g. soft-deleted holdings). */
export function selectedStocksOverlapSymbolSet(
  selected: ReadonlyArray<{ ticker: string; canonicalTicker: string }>,
  symbolSet: Set<string>
): boolean {
  if (!selected.length || symbolSet.size === 0) return false;
  return selected.some((s) =>
    isResolvedRowAlreadyInPortfolio(s.ticker, s.canonicalTicker, symbolSet)
  );
}

/** Row from getPortfolioStocksDetails (e.g. vw_portfolio_stocks_details). */
export type PortfolioStockCountryRow = {
  ticker?: string | null;
  canonical_ticker?: string | null;
  company_name?: string | null;
  country_name_display?: string | null;
  country_name?: string | null;
};

/**
 * Match a summary/job ticker to a portfolio row (exact symbol or same base, e.g. ENEL vs ENEL.MI.IT).
 */
export function findMatchingPortfolioStockRow(
  lookupTicker: string,
  rows: readonly PortfolioStockCountryRow[]
): PortfolioStockCountryRow | undefined {
  const q = lookupTicker.trim();
  if (!q || rows.length === 0) return undefined;
  for (const row of rows) {
    const symSet = buildPortfolioSymbolSet([
      {
        ticker: row.ticker || '',
        canonical_ticker: row.canonical_ticker ?? null,
      },
    ]);
    if (isResolvedRowAlreadyInPortfolio(q, q, symSet)) {
      return row;
    }
  }
  return undefined;
}

/**
 * Fills the success modal’s per-row `marketName` from portfolio detail rows, which use
 * `country_name_display` and `country_name` — not a separate “market” column on the API.
 * (See `getPortfolioStocksDetails` / `PortfolioStocksDetails`.)
 */
export function enrichAddedStockSummariesFromPortfolioRows<
  T extends {
    ticker: string;
    companyName: string;
    marketName: string;
    status?: 'Added' | 'Ingesting';
  }
>(summaries: T[], list: readonly PortfolioStockCountryRow[]): T[] {
  if (!list.length) return summaries;
  return summaries.map((s) => {
    const row = findMatchingPortfolioStockRow(s.ticker, list);
    if (!row) {
      return s;
    }
    const displayCountry = (
      row.country_name_display ||
      row.country_name ||
      ''
    ).trim();
    const company = row.company_name?.trim();
    return {
      ...s,
      marketName: displayCountry || s.marketName,
      companyName: company && company.length > 0 ? company : s.companyName,
    };
  });
}

const CSV_SOFT_DELETED_PREVIEW_MAX = 15;

/**
 * Sentence for CSV import when some raw tickers match soft-deleted portfolio rows.
 * `rawCsvTickers` should be the tickers actually queued for add (after active-dedupe / market filter).
 */
export function csvSoftDeletedRestoreSummary(
  rawCsvTickers: string[],
  softDeletedSymbolSet: Set<string>
): string | null {
  if (!rawCsvTickers.length || softDeletedSymbolSet.size === 0) return null;
  const hits = rawCsvTickers.filter((t) =>
    isResolvedRowAlreadyInPortfolio(t.trim(), t.trim(), softDeletedSymbolSet)
  );
  if (hits.length === 0) return null;
  const preview =
    hits.length <= CSV_SOFT_DELETED_PREVIEW_MAX
      ? hits.join(', ')
      : `${hits.slice(0, CSV_SOFT_DELETED_PREVIEW_MAX).join(', ')} (+${
          hits.length - CSV_SOFT_DELETED_PREVIEW_MAX
        } more)`;
  return `${hits.length} ticker(s) from this CSV were previously removed from this portfolio and will be restored when you add (Delete → Inactive): ${preview}.`;
}
