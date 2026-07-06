/**
 * Catalog / ingest tickers vs FMP listing symbols.
 * HTTP requests use the mapped symbol; API responses stay keyed by the requested symbol.
 */
export function mapSymbolForFmpRequest(symbol: string): string {
  const s = symbol.trim();
  if (!s) return s;

  if (/\.GB$/i.test(s)) {
    return s.replace(/\.GB$/i, '.L');
  }
  if (/\.AU$/i.test(s)) {
    return s.replace(/\.AU$/i, '.AX');
  }
  if (/\.CN$/i.test(s)) {
    const base = s.replace(/\.CN$/i, '');
    if (/^6/.test(base)) return `${base}.SS`;
    if (/^[03]/.test(base)) return `${base}.SZ`;
    return `${base}.SS`;
  }
  if (/\.US$/i.test(s)) {
    return s.replace(/\.US$/i, '');
  }

  return s;
}

/** Resolve Shanghai vs Shenzhen from catalog `.CN` tickers (e.g. 600048.CN → SSE). */
export function resolveChinaExchangeIdFromCatalogTicker(
  ticker: string
): 'SSE' | 'SZSE' | undefined {
  const upper = ticker.trim().toUpperCase();
  if (!upper.endsWith('.CN')) return undefined;
  const base = upper.slice(0, -3);
  if (/^6/.test(base)) return 'SSE';
  if (/^[03]/.test(base)) return 'SZSE';
  return 'SSE';
}
