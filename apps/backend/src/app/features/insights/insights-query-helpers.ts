/**
 * Pure SQL builder utilities for insights queries.
 */

import { sql, type SQL } from 'drizzle-orm';

function timestampRangeFilters(
  column: string,
  startDate?: string,
  endDate?: string
): SQL[] {
  const filters: SQL[] = [];
  if (startDate) {
    filters.push(sql`${sql.raw(column)} >= ${startDate}::timestamp`);
  }
  if (endDate) {
    filters.push(sql`${sql.raw(column)} <= ${endDate}::timestamp`);
  }
  return filters;
}

function joinSqlAnd(conditions: SQL[]): SQL {
  return sql.join(conditions, sql` AND `);
}

export function buildStocksMarketAlertsWhereClause(
  stockId: number,
  alertTypes?: string[],
  startDate?: string,
  endDate?: string,
  excludeAlertTypes?: string[]
): SQL {
  const conditions: SQL[] = [sql`stock_id = ${stockId}`];

  if (Array.isArray(alertTypes) && alertTypes.length > 0) {
    const typeConditions = alertTypes.map(
      (type) => sql`UPPER(alert_type) = ${type.toUpperCase()}`
    );
    conditions.push(sql`(${sql.join(typeConditions, sql` OR `)})`);
  }

  if (Array.isArray(excludeAlertTypes) && excludeAlertTypes.length > 0) {
    const excludeConditions = excludeAlertTypes.map(
      (type) => sql`UPPER(alert_type) <> ${type.toUpperCase()}`
    );
    conditions.push(sql`(${sql.join(excludeConditions, sql` AND `)})`);
  }

  conditions.push(...timestampRangeFilters('alert_date', startDate, endDate));

  return joinSqlAnd(conditions);
}
