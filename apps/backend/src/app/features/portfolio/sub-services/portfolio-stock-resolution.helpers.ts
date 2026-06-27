/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  inputMatchesStockRow,
  normalizePortfolioSymbol,
  buildLatestStocksDetailsLateralJoinSql,
} from './portfolio-query-helpers';

export async function findSoftDeletedStocksToRestore(
  queryEngine: QueryEngine,
  portfolioId: number,
  tickers: string[],
  canonicalTickers: string[] = []
): Promise<any[]> {
  const allInputs = [
    ...new Set(
      [...(tickers || []), ...(canonicalTickers || [])]
        .map((x) => normalizePortfolioSymbol(x))
        .filter(Boolean)
    ),
  ];
  if (allInputs.length === 0) return [];

  const result = await queryEngine.executeSql<any>`
    SELECT DISTINCT ON (ps.stock_id)
      ps.stock_id,
      sd.ticker,
      sd.canonical_ticker,
      sd.country_name,
      sd.country_name_display,
      sd.local_currency AS currency_code
    FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS)} ps
    JOIN ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} sd
      ON sd.stock_id = ps.stock_id
    WHERE ps.portfolio_id = ${portfolioId}
      AND LOWER(COALESCE(ps.action, '')) = 'delete'
    ORDER BY ps.stock_id, sd.price_date DESC NULLS LAST
  `;

  const seen = new Set<number>();
  return result.rows.filter((row: any) => {
    if (seen.has(row.stock_id)) return false;
    const hit =
      allInputs.includes(normalizePortfolioSymbol(row.ticker)) ||
      allInputs.includes(normalizePortfolioSymbol(row.canonical_ticker));
    if (!hit) return false;
    seen.add(row.stock_id);
    return true;
  });
}

export async function findExistingStocksByIdentifiers(
  queryEngine: QueryEngine,
  tickers: string[] = [],
  catalogIds: string[] = [],
  canonicalTickers: string[] = []
): Promise<{
  existing: any[];
  missing: {
    tickers: string[];
    catalogIds: string[];
    canonicalTickers: string[];
  };
}> {
  const allInputStrings = [
    ...new Set(
      [...(tickers || []), ...(canonicalTickers || [])]
        .map((t) => (t != null ? String(t).trim() : ''))
        .filter((t) => t.length > 0)
    ),
  ];

  if (allInputStrings.length === 0) {
    return {
      existing: [],
      missing: {
        tickers: [],
        catalogIds: catalogIds && catalogIds.length > 0 ? [...catalogIds] : [],
        canonicalTickers: [],
      },
    };
  }

  const result = await queryEngine.executeSql<any>`
    SELECT
      s.stock_id,
      s.ticker,
      s.canonical_ticker,
      sd.country_name_display,
      sd.country_name,
      sd.local_currency AS currency_code
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
    ${buildLatestStocksDetailsLateralJoinSql('s.stock_id')}
    WHERE s.ticker IN (${sql.join(
      allInputStrings.map((t) => sql`${t}`),
      sql`, `
    )})
       OR s.canonical_ticker IN (${sql.join(
         allInputStrings.map((t) => sql`${t}`),
         sql`, `
       )})
  `;

  const existing = result.rows;
  const rowSatisfiesInput = (input: string) =>
    existing.some((row) => inputMatchesStockRow(input, row));

  const missing = {
    tickers: (tickers || []).filter((t) => !rowSatisfiesInput(t)),
    catalogIds: catalogIds && catalogIds.length > 0 ? [...catalogIds] : [],
    canonicalTickers: (canonicalTickers || []).filter((t) => !rowSatisfiesInput(t)),
  };

  return { existing, missing };
}
