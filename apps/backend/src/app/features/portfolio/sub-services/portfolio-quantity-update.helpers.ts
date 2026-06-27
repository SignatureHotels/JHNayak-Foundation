import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
} from '../../../common/database/constants';
import { UpdatePortfolioStockQuantityResponse } from '@ef-workspace/shared-utility';
import { ExistingPortfolioStockRow } from './portfolio-mutations.types';

export function extractDatabaseError(
  error: unknown
): { code?: string; message?: string; detail?: string } | null {
  if (
    error &&
    typeof error === 'object' &&
    'cause' in error &&
    error.cause &&
    typeof error.cause === 'object' &&
    'code' in error.cause
  ) {
    return error.cause as { code?: string; message?: string; detail?: string };
  }
  return null;
}

export function isDrizzleError(error: unknown): error is { message: string } {
  return (
    error !== null &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  );
}

export async function getExistingPortfolioStock(
  queryEngine: QueryEngine,
  portfolioId: number,
  stockId: number
): Promise<ExistingPortfolioStockRow> {
  const existingRow = await queryEngine.executeSql<{
    portfolio_stock_id: number;
    portfolio_id: number;
    stock_id: number;
    quantity: number;
    avg_buy_price: number;
    currency_code: string;
    last_updated: string;
  }>`
    SELECT portfolio_stock_id, portfolio_id, stock_id, quantity, avg_buy_price, currency_code, last_updated
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
    WHERE portfolio_id = ${portfolioId} AND stock_id = ${stockId}
    ORDER BY last_updated DESC
    LIMIT 1
  `;

  if (existingRow.rows.length === 0) {
    throw new BadRequestException(
      `Portfolio stock with portfolio_id ${portfolioId} and stock_id ${stockId} not found`
    );
  }

  const existing = existingRow.rows[0];
  return {
    portfolio_id: existing.portfolio_id,
    stock_id: existing.stock_id,
    avg_buy_price: existing.avg_buy_price,
    currency_code: existing.currency_code,
  };
}

export async function getExistingPortfolioStockForGlobalUpdate(
  queryEngine: QueryEngine,
  preferredPortfolioId: number,
  stockId: number
): Promise<ExistingPortfolioStockRow> {
  try {
    return await getExistingPortfolioStock(queryEngine, preferredPortfolioId, stockId);
  } catch {
    const anyActiveRow = await queryEngine.executeSql<ExistingPortfolioStockRow>`
      SELECT portfolio_id, stock_id, avg_buy_price, currency_code
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      WHERE stock_id = ${stockId}
        AND LOWER(action) IS DISTINCT FROM 'delete'
      ORDER BY last_updated DESC
      LIMIT 1
    `;

    if (!anyActiveRow.rows.length) {
      throw new BadRequestException(`No active holdings found for stock_id ${stockId}`);
    }
    return anyActiveRow.rows[0];
  }
}

export async function doUpdatePortfolioStock(
  queryEngine: QueryEngine,
  existing: ExistingPortfolioStockRow,
  quantity: number
): Promise<UpdatePortfolioStockQuantityResponse> {
  const updateResult = await queryEngine
    .executeSql<UpdatePortfolioStockQuantityResponse>`
    UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
    SET quantity = ${quantity}, last_updated = CURRENT_TIMESTAMP
    WHERE portfolio_id = ${existing.portfolio_id} AND stock_id = ${existing.stock_id}
    RETURNING portfolio_stock_id, portfolio_id, stock_id, quantity, last_updated
  `;
  return updateResult.rows[0];
}

export async function doUpdatePortfolioStockQuantityByStockIdGlobally(
  queryEngine: QueryEngine,
  logger: Logger,
  stockId: number,
  quantity: number,
  preferredPortfolioIdForResponse: number,
  requestingUserId: number
): Promise<UpdatePortfolioStockQuantityResponse> {
  const updateResult = await queryEngine
    .executeSql<UpdatePortfolioStockQuantityResponse>`
    UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
    SET quantity = ${quantity}, last_updated = CURRENT_TIMESTAMP
    WHERE ps.stock_id = ${stockId}
      AND LOWER(ps.action) IS DISTINCT FROM 'delete'
    RETURNING ps.portfolio_stock_id, ps.portfolio_id, ps.stock_id, ps.quantity, ps.last_updated
  `;

  if (!updateResult.rows.length) {
    throw new BadRequestException(`No active holdings found for stock_id ${stockId}`);
  }

  logger.warn(
    `portfolio_stocks: quantity=${quantity} applied to stock_id=${stockId} for ${updateResult.rows.length} row(s); requestedByUserId=${requestingUserId}`
  );

  const preferred = updateResult.rows.find(
    (r) => r.portfolio_id === preferredPortfolioIdForResponse
  );
  return (preferred ?? updateResult.rows[0]) as UpdatePortfolioStockQuantityResponse;
}

export async function syncPortfolioSequence(queryEngine: QueryEngine): Promise<void> {
  const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_portfolio_id_seq`;
  const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO;
  await queryEngine.executeSql`
    SELECT setval('${sql.raw(sequenceName)}', (SELECT COALESCE(MAX(portfolio_id), 0) + 1 FROM ${sql.raw(tableName)}), false)
  `;
}

export async function syncPortfolioStockSequence(queryEngine: QueryEngine): Promise<void> {
  const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_stocks_portfolio_stock_id_seq`;
  const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS;
  await queryEngine.executeSql`
    SELECT setval('${sql.raw(sequenceName)}', (SELECT COALESCE(MAX(portfolio_stock_id), 0) + 1 FROM ${sql.raw(tableName)}), false)
  `;
}

export async function handleSequenceSyncError(
  queryEngine: QueryEngine,
  logger: Logger,
  existing: ExistingPortfolioStockRow,
  quantity: number,
  dbError: { code?: string; message?: string; detail?: string }
): Promise<UpdatePortfolioStockQuantityResponse> {
  logger.warn(
    'Portfolio stock ID sequence is out of sync. Attempting to fix automatically...'
  );
  try {
    await syncPortfolioStockSequence(queryEngine);
    logger.log('Sequence fixed successfully. Retrying insert...');
    return await doUpdatePortfolioStock(queryEngine, existing, quantity);
  } catch (retryError: unknown) {
    logger.error('Failed to fix sequence and retry:', retryError);
    throw new InternalServerErrorException(
      `Duplicate key error: ${
        dbError.detail || dbError.message || 'The portfolio_stock_id sequence may be out of sync.'
      }`
    );
  }
}

export async function handlePortfolioStockQuantityUpdateError(
  logger: Logger,
  queryEngine: QueryEngine,
  error: unknown,
  existing: ExistingPortfolioStockRow,
  quantity: number
): Promise<UpdatePortfolioStockQuantityResponse> {
  logger.error('Error updating portfolio stock quantity:', error);

  if (
    error instanceof BadRequestException ||
    error instanceof ForbiddenException
  ) {
    throw error;
  }

  const dbError = extractDatabaseError(error);

  if (dbError) {
    if (dbError.code === '42501') {
      throw new InternalServerErrorException(
        'Database permission denied. Please grant INSERT permission on ingest_db.portfolio_stocks table to the database user.'
      );
    }
    if (dbError.code === '23505') {
      return handleSequenceSyncError(queryEngine, logger, existing, quantity, dbError);
    }
    throw new InternalServerErrorException(
      `Database error: ${dbError.message || 'Unknown database error'} (Code: ${dbError.code})`
    );
  }

  if (isDrizzleError(error)) {
    throw new InternalServerErrorException(
      `Failed to update portfolio stock quantity: ${error.message}`
    );
  }

  throw new InternalServerErrorException(
    'An unexpected error occurred while updating portfolio stock quantity'
  );
}
