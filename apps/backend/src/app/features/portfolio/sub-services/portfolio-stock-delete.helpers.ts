import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { QueryEngine } from '../../../common/query-engine';
import { TABLE_NAMES, SCHEMA_NAMES } from '../../../common/database/constants';
import { SupportMailService } from '../supportmail.service';
import {
  StockDeleteApiResponse,
} from './portfolio-mutations.types';

export async function resolveStockDeleteTicker(
  queryEngine: QueryEngine,
  stockId: number,
  requestedTicker?: string
): Promise<string> {
  const stockResult = await queryEngine.executeSql<{
    ticker: string | null;
    canonical_ticker: string | null;
  }>`
    SELECT ticker, canonical_ticker
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
    WHERE stock_id = ${stockId}
    LIMIT 1
  `;

  const row = stockResult.rows[0];
  const resolved = (row?.ticker || '').trim();
  if (!resolved) {
    const fallback = requestedTicker?.trim();
    if (fallback) return fallback;
    throw new BadRequestException(
      `Unable to resolve ticker for stock_id ${stockId}`
    );
  }
  return resolved;
}

export async function deleteStockViaExternalApi(
  deps: {
    queryEngine: QueryEngine;
    configService: ConfigService;
    supportMailService: SupportMailService;
    logger: Logger;
  },
  stockId: number,
  requestedTicker?: string,
  requestingUserId?: number
): Promise<{ success: boolean; count: number } & StockDeleteApiResponse> {
  const deleteStocksUrl = deps.configService
    .get<string>('DELETE_STOCKS_URL')
    ?.trim();
  if (!deleteStocksUrl) {
    throw new InternalServerErrorException(
      'DELETE_STOCKS_URL not configured'
    );
  }

  const ticker = await resolveStockDeleteTicker(
    deps.queryEngine,
    stockId,
    requestedTicker
  );

  const userInfo = requestingUserId
    ? await deps.supportMailService.getLoggedUserInfo(requestingUserId)
    : null;

  const payload = {
    stock_id: stockId,
    ticker,
    email: userInfo?.email || '',
    dry_run: false,
  };

  try {
    const response = await axios.post<StockDeleteApiResponse>(
      deleteStocksUrl,
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );
    const data = response.data;
    if (!data?.ok) {
      throw new InternalServerErrorException(
        data?.error || 'Stock delete API returned an unsuccessful response'
      );
    }
    if (data.dry_run !== false || data.applied !== true) {
      throw new InternalServerErrorException(
        'Stock delete API did not confirm an applied delete'
      );
    }

    if (userInfo) {
      await deps.supportMailService.notifyStockDeletion(
        stockId,
        userInfo.fullName || 'Unknown User',
        userInfo.email,
        ticker
      );
    }

    return {
      ...data,
      success: true,
      count: data.total_deleted_rows ?? 0,
    };
  } catch (error: unknown) {
    const axiosError = error as {
      response?: { status?: number; data?: StockDeleteApiResponse & { details?: unknown } };
      message?: string;
    };
    const status = axiosError?.response?.status;
    const data = axiosError?.response?.data;
    if (status === 409) {
      throw new ConflictException(
        data || 'Stock validation failed before deletion'
      );
    }
    if (status) {
      throw new InternalServerErrorException(
        data?.error || data?.details || 'Stock delete API failed'
      );
    }
    if (
      error instanceof BadRequestException ||
      error instanceof ConflictException ||
      error instanceof InternalServerErrorException
    ) {
      throw error;
    }
    throw new InternalServerErrorException(
      axiosError?.message || 'Failed to call stock delete API'
    );
  }
}
