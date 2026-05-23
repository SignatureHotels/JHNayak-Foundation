import type { TickerSearch } from '@ef-workspace/shared-utility';
import type { AxiosInstance } from 'axios';
import { getTickerSearch } from '../../../api/portfolio/portfolio';
import { normalizeTickerKey } from './portfolioHoldingsMatch';

/** Row shape from global watchlist used to short-circuit search. */
export type WatchlistRowForCsv = {
  ticker?: string | null;
  canonical_ticker?: string | null;
  company_name?: string | null;
  catalog_id?: string | null;
  country_name?: string | null;
  country_name_display?: string | null;
};

export type CsvResolvedStockRow = {
  ticker: string;
  canonicalTicker: string;
  catalogId: string | null;
  companyName: string;
  marketName: string;
};

const SEARCH_LIMIT = 50;

const rowIdKeys = (r: TickerSearch): string[] =>
  [r.canonical_ticker, r.ticker, r.symbol, r.provider_ticker, r.base_symbol]
    .map((x) => normalizeTickerKey(x || ''))
    .filter(Boolean);

/**
 * Exact / alias match on full symbol (e.g. RELIANCE.NS === RELIANCE.NS).
 */
function matchExactOrAlias(
  rawInput: string,
  rows: TickerSearch[]
): TickerSearch | null {
  const nk = normalizeTickerKey(rawInput);
  if (!nk || !rows.length) return null;
  const hits = rows.filter((r) => rowIdKeys(r).some((k) => k === nk));
  if (hits.length === 0) return null;
  hits.sort(
    (a, b) =>
      (b.is_primary_resolution === true ? 1 : 0) -
      (a.is_primary_resolution === true ? 1 : 0)
  );
  return hits[0] ?? null;
}

function basePart(sym: string): string {
  const n = normalizeTickerKey(sym);
  const i = n.indexOf('.');
  return i >= 0 ? n.slice(0, i) : n;
}

/**
 * When CSV has a different exchange suffix than canonical (e.g. .IN vs .NS), prefer
 * same base symbol, primary listing first.
 */
function matchRelaxedSameBase(
  rawInput: string,
  rows: TickerSearch[]
): TickerSearch | null {
  if (!rows.length) return null;
  const b = basePart(rawInput);
  if (b.length < 1) return null;
  const hits = rows.filter((r) => {
    const c = r.canonical_ticker || r.ticker || r.symbol;
    if (!c) return false;
    return basePart(c) === b;
  });
  if (hits.length === 0) return null;
  hits.sort(
    (a, b) =>
      (b.is_primary_resolution === true ? 1 : 0) -
      (a.is_primary_resolution === true ? 1 : 0)
  );
  return hits[0] ?? null;
}

export function pickTickerSearchMatch(
  rawInput: string,
  rows: TickerSearch[]
): TickerSearch | null {
  if (!rows.length) return null;
  return matchExactOrAlias(rawInput, rows) || matchRelaxedSameBase(rawInput, rows);
}

export function tickerSearchToCsvRow(
  t: TickerSearch,
  rawFallback: string
): CsvResolvedStockRow {
  const canonical =
    (t.canonical_ticker || t.ticker || t.symbol || rawFallback).trim();
  return {
    ticker: (t.ticker || t.provider_ticker || t.symbol || rawFallback).trim(),
    canonicalTicker: canonical,
    catalogId: t.catalog_id ?? null,
    companyName: (t.company_name || '').trim(),
    marketName: (
      t.country_name_display ||
      t.country_name ||
      t.country ||
      ''
    ).trim(),
  };
}

async function searchOneRaw(
  apiClient: AxiosInstance,
  raw: string
): Promise<TickerSearch | null> {
  const q1 = raw.trim();
  if (!q1) return null;

  let rows = await getTickerSearch(apiClient, q1, SEARCH_LIMIT, 0);
  let pick = pickTickerSearchMatch(q1, rows);
  if (pick) return pick;

  if (q1.includes('.')) {
    const base = q1.split('.')[0]?.trim() ?? '';
    if (base.length >= 1) {
      rows = await getTickerSearch(apiClient, base, SEARCH_LIMIT, 0);
      pick = pickTickerSearchMatch(q1, rows);
      if (pick) return pick;
    }
  }

  return null;
}

function findOnWatchlist(
  raw: string,
  watchlist: WatchlistRowForCsv[]
): CsvResolvedStockRow | null {
  const nk = normalizeTickerKey(raw);
  if (!nk) return null;
  const row = watchlist.find(
    (s) =>
      normalizeTickerKey(s.ticker || '') === nk ||
      normalizeTickerKey(s.canonical_ticker || '') === nk
  );
  if (!row) return null;
  const canonical =
    (row.canonical_ticker || row.ticker || raw).trim() || raw;
  return {
    ticker: (row.ticker || raw).trim(),
    canonicalTicker: canonical,
    catalogId: row.catalog_id ?? null,
    companyName: (row.company_name || '').trim(),
    marketName: (
      row.country_name_display ||
      row.country_name ||
      ''
    ).trim(),
  };
}

/**
 * Deduplicate raw list preserving first occurrence order.
 */
function uniqueRawTickers(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of raw) {
    const k = normalizeTickerKey(t);
    if (!k) continue;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t.trim());
  }
  return out;
}

const BATCH = 4;

/**
 * For each unique CSV ticker: watchlist match, else GET ticker-search and pick best match.
 * Unresolved symbols are listed in `notFound`.
 */
export async function resolveCsvTickersForImport(
  apiClient: AxiosInstance,
  rawTickers: string[],
  watchlist: WatchlistRowForCsv[]
): Promise<{
  resolved: CsvResolvedStockRow[];
  notFound: string[];
}> {
  const order = uniqueRawTickers(rawTickers);
  if (order.length === 0) {
    return { resolved: [], notFound: [] };
  }

  const runOne = async (raw: string) => {
    const fromWl = findOnWatchlist(raw, watchlist);
    if (fromWl) {
      return { kind: 'ok' as const, row: fromWl, raw };
    }
    const pick = await searchOneRaw(apiClient, raw);
    if (pick) {
      return { kind: 'ok' as const, row: tickerSearchToCsvRow(pick, raw), raw };
    }
    return { kind: 'missing' as const, raw };
  };

  const results: Awaited<ReturnType<typeof runOne>>[] = [];
  for (let i = 0; i < order.length; i += BATCH) {
    const batch = order.slice(i, i + BATCH);
    const part = await Promise.all(batch.map((raw) => runOne(raw)));
    results.push(...part);
  }

  const resolved: CsvResolvedStockRow[] = [];
  const notFound: string[] = [];
  for (const r of results) {
    if (r.kind === 'ok') {
      resolved.push(r.row);
    } else {
      notFound.push(r.raw);
    }
  }
  return { resolved, notFound };
}
