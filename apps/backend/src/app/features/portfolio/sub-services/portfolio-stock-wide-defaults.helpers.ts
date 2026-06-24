import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
} from '../../../common/database/constants';
import { PortfolioStockWideDefaults } from './portfolio-mutations.types';

export const EMPTY_PORTFOLIO_STOCK_WIDE_DEFAULTS: PortfolioStockWideDefaults = {
  quantity: 0,
  priority: 0,
  avgBuyPrice: 0,
};

/** Latest non-deleted holding per stock_id (quantity/priority are updated globally). */
export async function fetchPortfolioStockWideDefaultsByStockIds(
  queryEngine: QueryEngine,
  stockIds: number[]
): Promise<Map<number, PortfolioStockWideDefaults>> {
  const defaults = new Map<number, PortfolioStockWideDefaults>();
  const uniqueIds = [...new Set(stockIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0) return defaults;

  const result = await queryEngine.executeSql<{
    stock_id: number;
    quantity: number | string;
    priority: number | string | null;
    avg_buy_price: number | string | null;
  }>`
    SELECT DISTINCT ON (ps.stock_id)
      ps.stock_id,
      ps.quantity,
      ps.priority,
      ps.avg_buy_price
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
    WHERE ps.stock_id IN (${sql.join(uniqueIds.map((id) => sql`${id}`), sql`, `)})
      AND LOWER(COALESCE(ps.action, '')) IS DISTINCT FROM 'delete'
    ORDER BY ps.stock_id, ps.quantity DESC, ps.last_updated DESC NULLS LAST
  `;

  for (const row of result.rows) {
    defaults.set(Number(row.stock_id), {
      quantity: Number(row.quantity) || 0,
      priority: Number(row.priority) || 0,
      avgBuyPrice: Number(row.avg_buy_price) || 0,
    });
  }
  return defaults;
}

export function resolvePortfolioStockWideDefaults(
  defaults: Map<number, PortfolioStockWideDefaults>,
  stockId: number
): PortfolioStockWideDefaults {
  return defaults.get(stockId) ?? EMPTY_PORTFOLIO_STOCK_WIDE_DEFAULTS;
}
