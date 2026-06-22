/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioMutationsService — all write operations, stock ingestion, ticker search.
 * Covers: createPortfolio, updatePortfolio, addStocksToPortfolio, deletePortfolio,
 * deleteUserPortfolios, updatePortfolioStockQuantity/Action/Priority, updateUserStock*,
 * deleteStockSystemWide, updateStockActionSystemWide, getTickerSearch,
 * triggerExternalIngestion, getExternalIngestionStatus, getStockIngestionJobs,
 * checkTickersExist, and all private helpers for mutations.
 */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  UpdatePortfolioStockQuantityRequest,
  UpdatePortfolioStockQuantityResponse,
  UpdatePortfolioStockActionRequest,
  UpdatePortfolioStockActionResponse,
  UpdatePortfolioStockPriorityRequest,
  UpdatePortfolioStockPriorityResponse,
  TickerSearch,
  IngestionTriggerResponse,
  IngestionStatusResponse,
  StockIngestionJobProgress,
} from '@ef-workspace/shared-utility';
import { SupportMailService } from '../supportmail.service';
import { PortfolioHelperService } from './portfolio-helper.service';
import {
  SHARED_PORTFOLIO_ID,
  normalizePortfolioSymbol,
  inputMatchesStockRow,
  readPgRowField,
} from './portfolio-query-helpers';

type StockDeleteActionRequest = UpdatePortfolioStockActionRequest & {
  ticker?: string;
  dry_run?: boolean;
};

type StockDeleteApiResponse = {
  ok: boolean;
  dry_run?: boolean;
  applied?: boolean;
  transaction?: string;
  schemas?: string[];
  targets?: Array<{
    stock_id: number;
    ticker: string;
    company_name?: string | null;
  }>;
  deleted?: Array<{ schema: string; table: string; rows: number }>;
  total_deleted_rows?: number;
  error?: string;
  details?: unknown;
};

@Injectable()
export class PortfolioMutationsService {
  private readonly logger = new Logger(PortfolioMutationsService.name);

  /** Tracks request IDs we've already emailed a failure notification for. */
  private readonly alertedFailedIngestionRequestIds = new Set<number>();

  constructor(
    @Inject('DATABASE_CONNECTION') private readonly database: NodePgDatabase,
    private readonly queryEngine: QueryEngine,
    private readonly supportMailService: SupportMailService,
    private readonly helper: PortfolioHelperService,
    private readonly configService: ConfigService
  ) {}

  // ---------------------------------------------------------------------------
  // Portfolio CRUD
  // ---------------------------------------------------------------------------

  async createPortfolio(
    userId: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<any> {
    return this.database.transaction(async (tx) => {
      try {
        const portfolioResult = await tx.execute(sql`
          INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          (portfolio_name, owner_id, user_id, created_at)
          VALUES (${name}, 'ef_admin', ${userId}, NOW())
          RETURNING portfolio_id
        `);

        const portfolioId = (portfolioResult.rows[0] as any).portfolio_id;

        const identifiersCount =
          (tickers?.length || 0) +
          (catalogIds?.length || 0) +
          (canonicalTickers?.length || 0);

        if (identifiersCount > 0) {
          const { existing, missing } =
            await this.findExistingStocksByIdentifiers(
              tickers,
              catalogIds,
              canonicalTickers
            );

          const allowedMarkets = await this.helper.getAllowedMarkets(userId);
          if (allowedMarkets) {
            const unauthorized = existing.filter(
              (s) => s.country_name && !allowedMarkets.includes(s.country_name)
            );
            if (unauthorized.length > 0) {
              const unauthorizedTickers = unauthorized
                .map((s) => s.ticker)
                .join(', ');
              throw new ForbiddenException(
                `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
              );
            }
          }

          if (existing.length > 0) {
            for (const stock of existing) {
              await tx.execute(sql`
                INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
                (portfolio_id, stock_id, last_updated, action, quantity, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${portfolioId}, ${stock.stock_id}, NOW(), 'Inactive', 0, 0, ${
                  stock.local_currency || 'USD'
                }, ${stock.country_name || null}, ${stock.country_name_display || null})
                ON CONFLICT (portfolio_id, stock_id)
                DO UPDATE SET action = 'Inactive', last_updated = NOW(), country_name_display = EXCLUDED.country_name_display
                WHERE LOWER(${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}.action) = 'delete'
              `);
            }
          }

          if (
            missing.tickers.length > 0 ||
            missing.catalogIds.length > 0 ||
            missing.canonicalTickers.length > 0
          ) {
            await this.triggerExternalIngestion(
              missing.tickers,
              requestedBy,
              portfolioId,
              missing.catalogIds,
              missing.canonicalTickers
            );
          }
        }

        return { portfolio_id: portfolioId, success: true };
      } catch (error: any) {
        this.logger.error(`Error creating portfolio: ${error.message}`, {
          code: error.code,
          detail: error.detail,
          stack: error.stack,
        });
        if (
          error.code === '23505' ||
          error.message?.includes('duplicate key')
        ) {
          return await this.handlePortfolioSequenceSyncError(
            userId,
            name,
            requestedBy,
            tickers,
            error
          );
        }
        throw new InternalServerErrorException('Failed to create portfolio');
      }
    });
  }

  async updatePortfolio(
    id: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    await this.helper.assertPortfolioWriteAllowed(id, requestingUserId, role);

    return this.database.transaction(async (tx) => {
      try {
        await tx.execute(sql`
          UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          SET portfolio_name = ${name}
          WHERE portfolio_id = ${id}
        `);

        const identifiersCount =
          (tickers?.length || 0) +
          (catalogIds?.length || 0) +
          (canonicalTickers?.length || 0);

        if (identifiersCount > 0) {
          const softDeletedRestores = await this.findSoftDeletedStocksToRestore(
            id,
            tickers,
            canonicalTickers
          );
          const restoreAuditUser =
            softDeletedRestores.length > 0
              ? await this.supportMailService.getLoggedUserInfo(requestingUserId)
              : null;

          if (softDeletedRestores.length > 0) {
            const ownerId = await this.helper.getPortfolioOwnerId(id);
            const allowedMarkets = await this.helper.getAllowedMarkets(ownerId);
            if (allowedMarkets) {
              const unauthorized = softDeletedRestores.filter(
                (s) => s.country_name && !allowedMarkets.includes(s.country_name)
              );
              if (unauthorized.length > 0) {
                const unauthorizedTickers = unauthorized
                  .map((s) => s.ticker)
                  .join(', ');
                throw new ForbiddenException(
                  `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
                );
              }
            }

            for (const stock of softDeletedRestores) {
              const restoreResult = await tx.execute(sql`
                INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
                (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
                  restoreAuditUser?.fullName || 'Unknown User'
                }, 0, 0, ${stock.local_currency || 'USD'}, ${
                  stock.country_name || null
                }, ${stock.country_name_display || null})
                ON CONFLICT (portfolio_id, stock_id)
                DO UPDATE SET action = 'Inactive',
                  actioned_by = ${restoreAuditUser?.fullName || 'Unknown User'},
                  last_updated = NOW(),
                  country_name_display = EXCLUDED.country_name_display
                WHERE LOWER(${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}.action) = 'delete'
              `);

              if ((restoreResult.rowCount ?? 0) > 0 && restoreAuditUser) {
                await this.supportMailService.notifyStockRestore(
                  stock.stock_id,
                  restoreAuditUser.fullName,
                  restoreAuditUser.email
                );
              }
            }
          }

          const restoredSymbolKeys = new Set<string>();
          for (const row of softDeletedRestores) {
            const tickerKey = normalizePortfolioSymbol(row.ticker);
            const canonicalKey = normalizePortfolioSymbol(row.canonical_ticker);
            if (tickerKey) restoredSymbolKeys.add(tickerKey);
            if (canonicalKey) restoredSymbolKeys.add(canonicalKey);
          }
          const ingestionTickers = (tickers || []).filter(
            (ticker) => !restoredSymbolKeys.has(normalizePortfolioSymbol(ticker))
          );
          const ingestionCanonicalTickers = (canonicalTickers || []).filter(
            (ticker) => !restoredSymbolKeys.has(normalizePortfolioSymbol(ticker))
          );
          const stringIdentifiersSatisfiedByRestore =
            ((tickers?.length || 0) > 0 || (canonicalTickers?.length || 0) > 0) &&
            ingestionTickers.length === 0 &&
            ingestionCanonicalTickers.length === 0;
          const ingestionCatalogIds = stringIdentifiersSatisfiedByRestore
            ? []
            : catalogIds || [];

          if (
            ingestionTickers.length > 0 ||
            ingestionCatalogIds.length > 0 ||
            ingestionCanonicalTickers.length > 0
          ) {
            await this.triggerExternalIngestion(
              ingestionTickers,
              requestedBy,
              id,
              ingestionCatalogIds,
              ingestionCanonicalTickers
            );
          }
        }

        return { success: true };
      } catch (error: any) {
        this.logger.error(`Error updating portfolio ${id}: ${error.message}`, error);
        throw new InternalServerErrorException('Failed to update portfolio');
      }
    });
  }

  async addStocksToPortfolio(
    id: number,
    tickers: string[],
    requestedBy: string,
    catalogIds: string[] | undefined,
    canonicalTickers: string[] | undefined,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    const identifiersCount =
      (tickers?.length || 0) +
      (catalogIds?.length || 0) +
      (canonicalTickers?.length || 0);
    if (identifiersCount === 0) return { success: true, count: 0 };

    await this.helper.assertPortfolioWriteAllowed(id, requestingUserId, role);

    this.logger.log(
      `Smart Ingestion: processing ${identifiersCount} stocks for portfolio ${id}`
    );

    const ownerId = await this.helper.getPortfolioOwnerId(id);

    const softDeletedRestores = await this.findSoftDeletedStocksToRestore(
      id,
      tickers,
      canonicalTickers
    );
    const restoredStockIds = new Set(
      softDeletedRestores.map((r: { stock_id: number }) => r.stock_id)
    );
    const preferredStockIdBySymbol = new Map<string, number>();
    for (const r of softDeletedRestores) {
      const k = normalizePortfolioSymbol(
        (r as { canonical_ticker?: string; ticker?: string }).canonical_ticker ||
          (r as { ticker?: string }).ticker
      );
      if (k) {
        preferredStockIdBySymbol.set(k, (r as { stock_id: number }).stock_id);
      }
    }

    const satisfiedKeys = new Set<string>();
    for (const r of softDeletedRestores) {
      for (const raw of [...(tickers || []), ...(canonicalTickers || [])]) {
        if (inputMatchesStockRow(raw, r)) {
          satisfiedKeys.add(normalizePortfolioSymbol(raw));
        }
      }
    }

    const { existing, missing: rawMissing } =
      await this.findExistingStocksByIdentifiers(tickers, catalogIds, canonicalTickers);

    const existingToUpsert = existing.filter((row: any) => {
      if (restoredStockIds.has(row.stock_id)) return false;
      const sym = normalizePortfolioSymbol(row.canonical_ticker || row.ticker);
      const preferred = sym ? preferredStockIdBySymbol.get(sym) : undefined;
      if (preferred != null && row.stock_id !== preferred) return false;
      return true;
    });

    for (const row of existingToUpsert) {
      for (const raw of [...(tickers || []), ...(canonicalTickers || [])]) {
        if (inputMatchesStockRow(raw, row)) {
          satisfiedKeys.add(normalizePortfolioSymbol(raw));
        }
      }
    }

    const allStocksForMarketCheck = [...softDeletedRestores, ...existingToUpsert];
    const allowedMarkets = await this.helper.getAllowedMarkets(ownerId);
    if (allowedMarkets) {
      const unauthorized = allStocksForMarketCheck.filter(
        (s) => s.country_name && !allowedMarkets.includes(s.country_name)
      );
      if (unauthorized.length > 0) {
        const unauthorizedTickers = unauthorized.map((s) => s.ticker).join(', ');
        throw new ForbiddenException(
          `You are not authorized to add stocks from the following markets: ${unauthorizedTickers}`
        );
      }
    }

    const restoreAuditUser =
      softDeletedRestores.length > 0
        ? await this.supportMailService.getLoggedUserInfo(requestingUserId)
        : null;

    for (const stock of softDeletedRestores) {
      const restoreResult = await this.database.execute(sql`
        INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, avg_buy_price, currency_code, country_name, country_name_display)
        VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
          restoreAuditUser?.fullName || 'Unknown User'
        }, 0, 0, ${stock.local_currency || 'USD'}, ${stock.country_name || null}, ${
          stock.country_name_display || null
        })
        ON CONFLICT (portfolio_id, stock_id)
        DO UPDATE SET action = 'Inactive',
          actioned_by = ${restoreAuditUser?.fullName || 'Unknown User'},
          last_updated = NOW(),
          country_name_display = EXCLUDED.country_name_display
        WHERE LOWER(${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}.action) = 'delete'
      `);

      if ((restoreResult.rowCount ?? 0) > 0 && restoreAuditUser) {
        await this.supportMailService.notifyStockRestore(
          stock.stock_id,
          restoreAuditUser.fullName,
          restoreAuditUser.email
        );
      }
    }

    if (existingToUpsert.length > 0) {
      this.logger.log(
        `Adding ${existingToUpsert.length} existing stocks directly to portfolio ${id}`
      );
      for (const stock of existingToUpsert) {
        await this.database.execute(sql`
          INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
          (portfolio_id, stock_id, last_updated, action, quantity, avg_buy_price, currency_code, country_name, country_name_display)
          VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', 0, 0, ${
            stock.local_currency || 'USD'
          }, ${stock.country_name || null}, ${stock.country_name_display || null})
          ON CONFLICT (portfolio_id, stock_id)
          DO UPDATE SET action = 'Inactive', last_updated = NOW(), country_name_display = EXCLUDED.country_name_display
          WHERE LOWER(${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}.action) = 'delete'
        `);
      }
    }

    const hasStringIdentifiers =
      (tickers?.length || 0) + (canonicalTickers?.length || 0) > 0;
    const stringIdentifiersSatisfied =
      hasStringIdentifiers &&
      (tickers || []).every((t) => satisfiedKeys.has(normalizePortfolioSymbol(t))) &&
      (canonicalTickers || []).every((t) => satisfiedKeys.has(normalizePortfolioSymbol(t)));

    const ingestionMissing = {
      tickers: (tickers || []).filter(
        (t) => !satisfiedKeys.has(normalizePortfolioSymbol(t))
      ),
      canonicalTickers: (canonicalTickers || []).filter(
        (t) => !satisfiedKeys.has(normalizePortfolioSymbol(t))
      ),
      catalogIds:
        stringIdentifiersSatisfied && hasStringIdentifiers
          ? []
          : rawMissing.catalogIds || [],
    };

    let ingestionResponse: any = {
      success: true,
      count: softDeletedRestores.length + existingToUpsert.length,
    };

    if (
      ingestionMissing.tickers.length > 0 ||
      ingestionMissing.catalogIds.length > 0 ||
      ingestionMissing.canonicalTickers.length > 0
    ) {
      this.logger.log(
        `Triggering ingestion for ${
          ingestionMissing.tickers.length +
          ingestionMissing.catalogIds.length +
          ingestionMissing.canonicalTickers.length
        } new stocks`
      );
      ingestionResponse = await this.triggerExternalIngestion(
        ingestionMissing.tickers,
        requestedBy,
        id,
        ingestionMissing.catalogIds,
        ingestionMissing.canonicalTickers
      );
    }

    const existingMetadata = [...softDeletedRestores, ...existingToUpsert].map(
      (s) => ({
        ticker: s.canonical_ticker || s.ticker,
        companyName: 'Existing Stock',
        marketName: s.country_name_display || 'Global',
        status: 'Added',
      })
    );

    return { ...ingestionResponse, existingMetadata };
  }

  async deletePortfolio(
    id: number,
    requestingUserId: number,
    role?: string
  ): Promise<any> {
    if (id === SHARED_PORTFOLIO_ID) {
      if (role !== 'admin') {
        throw new ForbiddenException(
          'Only administrators can delete the shared default portfolio'
        );
      }
    } else {
      await this.helper.assertPortfolioWriteAllowed(id, requestingUserId, role);
    }

    return this.database.transaction(async (tx) => {
      try {
        await tx.execute(sql`
          DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
          WHERE portfolio_id = ${id}
        `);

        const result = await tx.execute(sql`
          DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
          WHERE portfolio_id = ${id}
          RETURNING portfolio_id
        `);

        if (result.rows.length === 0) {
          throw new BadRequestException(`Portfolio with ID ${id} not found`);
        }

        return { success: true, portfolio_id: id };
      } catch (error: any) {
        if (error instanceof BadRequestException) throw error;
        this.logger.error(`Error deleting portfolio ${id}: ${error.message}`, error);
        throw new InternalServerErrorException('Failed to delete portfolio');
      }
    });
  }

  async deleteUserPortfolios(userId: number, tx?: any): Promise<void> {
    const executor = tx || this.database;

    const userResult = await this.queryEngine.executeSql`
      SELECT email FROM ingest_db.users WHERE user_id = ${userId}
    `;
    if (userResult.rows.length === 0) return;
    const userEmail = (userResult.rows[0] as any).email;

    const portfoliosResult = await executor.execute(sql`
      SELECT portfolio_id
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO)}
      WHERE owner_id = ${userEmail}
    `);

    for (const { portfolio_id } of portfoliosResult.rows as { portfolio_id: number }[]) {
      await executor.execute(sql`
        DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        WHERE portfolio_id = ${portfolio_id}
      `);
      await executor.execute(sql`
        DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)}
        WHERE portfolio_id = ${portfolio_id}
      `);
    }
  }

  // ---------------------------------------------------------------------------
  // Stock-level mutations
  // ---------------------------------------------------------------------------

  async updatePortfolioStockQuantity(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.validateUpdateRequest(portfolioId, stockId, updateRequest);
    await this.helper.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    const existing = await this.getExistingPortfolioStockForGlobalUpdate(
      portfolioId,
      stockId
    );

    try {
      return await this.doUpdatePortfolioStockQuantityByStockIdGlobally(
        stockId,
        updateRequest.quantity,
        portfolioId,
        requestingUserId
      );
    } catch (error: unknown) {
      return this.handleUpdateError(error, existing, updateRequest.quantity);
    }
  }

  async updatePortfolioStockAction(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockActionResponse> {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (!updateRequest.action) throw new BadRequestException('Action is required');

    await this.helper.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    if (updateRequest.action === 'Delete') {
      return (await this.deleteStockViaExternalApi(
        stockId,
        (updateRequest as StockDeleteActionRequest).ticker,
        requestingUserId
      )) as any;
    }

    const actionedBy: string | null = null;

    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockActionResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET
        action = ${updateRequest.action},
        actioned_by = ${actionedBy},
        last_updated = CURRENT_TIMESTAMP
      WHERE portfolio_id = ${portfolioId}
        AND stock_id = ${stockId}
      RETURNING portfolio_stock_id, portfolio_id, stock_id, action, last_updated
    `;

    if (updateResult.rows.length === 0) {
      throw new BadRequestException(
        `Portfolio stock with portfolio_id ${portfolioId} and stock_id ${stockId} not found`
      );
    }

    return updateResult.rows[0];
  }

  async updatePortfolioStockPriority(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest,
    requestingUserId: number,
    role?: string
  ): Promise<UpdatePortfolioStockPriorityResponse> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (updateRequest.priority === undefined) {
      throw new BadRequestException('Priority is required');
    }

    await this.helper.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockPriorityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET priority = ${updateRequest.priority}, last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      RETURNING ps.portfolio_stock_id, ps.portfolio_id, ps.stock_id, ps.priority, ps.last_updated
    `;

    if (updateResult.rows.length === 0) {
      throw new BadRequestException(`No active holdings found for stock_id ${stockId}`);
    }

    const preferred = updateResult.rows.find((r) => r.portfolio_id === portfolioId);
    return (preferred ?? updateResult.rows[0]) as UpdatePortfolioStockPriorityResponse;
  }

  async updateUserStockPriorityGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockPriorityRequest
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (updateRequest.priority === undefined) {
      throw new BadRequestException('Priority is required');
    }

    const updateResult = await this.queryEngine.executeSql`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET priority = ${updateRequest.priority}, last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
    `;
    return { success: true, count: updateResult.rowCount ?? 0 };
  }

  async updateUserStockActionGlobal(
    userId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (!updateRequest.action) throw new BadRequestException('Action is required');

    if (updateRequest.action === 'Delete') {
      return this.deleteStockViaExternalApi(
        stockId,
        (updateRequest as StockDeleteActionRequest).ticker,
        userId
      );
    }

    const actionedBy: string | null = null;

    return this.database.transaction(async (tx) => {
      const portfoliosResult = await tx.execute<{ portfolio_id: number }>(sql`
        SELECT portfolio_id
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO)}
        WHERE user_id = ${userId} OR portfolio_id = 4
      `);

      const portfolioIds = portfoliosResult.rows.map((r) => r.portfolio_id);
      if (portfolioIds.length === 0) {
        throw new BadRequestException('User has no portfolios');
      }

      const updateResult = await tx.execute(sql`
        UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        SET
          action = ${updateRequest.action},
          actioned_by = ${actionedBy},
          last_updated = CURRENT_TIMESTAMP
        WHERE portfolio_id IN (${sql.join(
          portfolioIds.map((id) => sql`${id}`),
          sql`, `
        )})
          AND stock_id = ${stockId}
      `);

      if (updateRequest.action === 'Active' && updateResult.rowCount === 0) {
        const stockResult = await tx.execute<{
          ticker: string;
          currency_code: string;
          country_name: string;
        }>(sql`
          SELECT DISTINCT ON (stock_id) ticker, local_currency AS currency_code, country_name
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
          WHERE stock_id = ${stockId}
          ORDER BY stock_id, price_date DESC NULLS LAST
          LIMIT 1
        `);

        if (stockResult.rows.length > 0) {
          const stock = stockResult.rows[0];
          const primaryPortfolioId = portfolioIds[0];
          await tx.execute(sql`
            INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
            (portfolio_id, stock_id, quantity, avg_buy_price, currency_code, country_name, action, last_updated)
            VALUES (${primaryPortfolioId}, ${stockId}, 0, 0, ${stock.currency_code}, ${stock.country_name}, 'Active', NOW())
            ON CONFLICT (portfolio_id, stock_id) DO UPDATE SET action = 'Active', last_updated = NOW()
          `);
          return { success: true, count: 1 };
        }
      }

      return { success: true, count: updateResult.rowCount ?? 0 };
    });
  }

  async deleteStockSystemWide(
    stockId: number,
    requestingUserId?: number
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    return this.deleteStockViaExternalApi(stockId, undefined, requestingUserId);
  }

  async updateStockActionSystemWide(
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (!updateRequest.action) throw new BadRequestException('Action is required');

    if (updateRequest.action === 'Delete') {
      return this.deleteStockViaExternalApi(
        stockId,
        (updateRequest as StockDeleteActionRequest).ticker,
        requestingUserId
      );
    }

    const actionedBy: string | null = null;

    const updateResult = await this.queryEngine.executeSql`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET
        action = ${updateRequest.action},
        actioned_by = ${actionedBy},
        last_updated = CURRENT_TIMESTAMP
      WHERE stock_id = ${stockId}
    `;

    return { success: true, count: updateResult.rowCount ?? 0 };
  }

  private async resolveStockDeleteTicker(
    stockId: number,
    requestedTicker?: string
  ): Promise<string> {
    const stockResult = await this.queryEngine.executeSql<{
      ticker: string | null;
      canonical_ticker: string | null;
    }>`
      SELECT ticker, canonical_ticker
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
      WHERE stock_id = ${stockId}
      ORDER BY price_date DESC NULLS LAST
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

  private async deleteStockViaExternalApi(
    stockId: number,
    requestedTicker?: string,
    requestingUserId?: number
  ): Promise<{ success: boolean; count: number } & StockDeleteApiResponse> {
    const deleteStocksUrl = this.configService
      .get<string>('DELETE_STOCKS_URL')
      ?.trim();
    if (!deleteStocksUrl) {
      throw new InternalServerErrorException(
        'DELETE_STOCKS_URL not configured'
      );
    }

    const ticker = await this.resolveStockDeleteTicker(stockId, requestedTicker);

    // Resolve user info before the API call so we can:
    // 1. Include email in the Lambda payload (for deleted_by_email audit)
    // 2. Reuse it for the notification email without a second DB lookup
    const userInfo = requestingUserId
      ? await this.supportMailService.getLoggedUserInfo(requestingUserId)
      : null;

    const payload = {
      stock_id: stockId,
      ticker,
      email: userInfo?.email || '',   // Lambda uses this for deleted_by_email audit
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
        await this.supportMailService.notifyStockDeletion(
          stockId,
          userInfo.fullName || 'Unknown User',
          userInfo.email,
          ticker  // pre-resolved before the external delete — stock may no longer exist in DB
        );
      }

      return {
        ...data,
        success: true,
        count: data.total_deleted_rows ?? 0,
      };
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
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
        error?.message || 'Failed to call stock delete API'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Ticker search
  // ---------------------------------------------------------------------------

  async getTickerSearch(query = '', _limit = 400, _offset = 0): Promise<TickerSearch[]> {
    const searchUrl = this.configService.get<string>('SEARCH_STOCK_URL');
    if (!searchUrl) {
      this.logger.error('SEARCH_STOCK_URL not configured');
      return [];
    }

    try {
      const response = await axios.get(`${searchUrl}/search`, {
        params: { q: query },
      });

      const data = response.data || [];
      return data.map((item: any) => ({
        id:
          item.id != null
            ? String(item.id)
            : item.catalog_id != null
            ? String(item.catalog_id)
            : null,
        symbol: item.symbol,
        company_name: item.company_name || item['company name'],
        exchange_code: item.exchange_code || item['exchange code'],
        currency: item.currency,
        country: item.country,
        fmp_available: item.fmp_available,
        data_source: item.data_source,
        canonical_symbol: item.canonical_symbol,
        base_symbol: item.base_symbol,
        market_code: item.market_code,
        country_code: item.country_code,
        country_name_display: item.country_name_display || item.country_name,
        provider_name: item.provider_name,
        provider_symbol: item.provider_symbol,
        provider_exchange_code: item.provider_exchange_code,
        stock_id: item.stock_id,
        is_primary_resolution: item.is_primary_resolution,
        is_active: item.is_active,
        alias_type: item.alias_type,
        is_ambiguous: item.is_ambiguous,
        canonical_ticker: item.canonical_ticker,
        catalog_id: item.catalog_id,
        ticker: item.ticker,
        provider_ticker: item.provider_ticker,
        country_name: item.country_name,
      }));
    } catch (error: any) {
      this.logger.error(`Error fetching ticker search: ${error?.message || error}`);
      return [];
    }
  }

  async checkTickersExist(tickers: string[]): Promise<Record<string, boolean>> {
    if (!tickers || tickers.length === 0) return {};

    const stocksResult = await this.queryEngine.executeSql<{ ticker: string }>`
      SELECT DISTINCT ticker
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
      WHERE ticker IN (${sql.join(
        tickers.map((t) => sql`${t}`),
        sql`, `
      )})
    `;

    const existingTickers = new Set(
      stocksResult.rows.map((r) => r.ticker.toUpperCase())
    );
    const result: Record<string, boolean> = {};
    for (const ticker of tickers) {
      result[ticker] = existingTickers.has(ticker.toUpperCase());
    }
    return result;
  }

  // ---------------------------------------------------------------------------
  // External ingestion
  // ---------------------------------------------------------------------------

  async triggerExternalIngestion(
    tickers: string[] | undefined,
    requestedBy: string,
    portfolioId?: number,
    catalogIds?: string[],
    canonicalTickers?: string[]
  ): Promise<IngestionTriggerResponse> {
    const addingStocksUrl = this.configService.get<string>('ADDING_STOCKS_URL');
    const apiKey = this.configService.get<string>('ADDING_STOCKS_API_SECRET_KEY');
    if (!addingStocksUrl) {
      throw new InternalServerErrorException('ADDING_STOCKS_URL not configured');
    }

    try {
      const payload = {
        portfolio_id: portfolioId,
        requested_by: requestedBy,
        catalog_ids: catalogIds && catalogIds.length > 0 ? catalogIds : undefined,
        tickers: tickers && tickers.length > 0 ? tickers : undefined,
        canonical_tickers:
          canonicalTickers && canonicalTickers.length > 0 ? canonicalTickers : undefined,
      };
      this.logger.log(
        `Triggering external ingestion at ${addingStocksUrl}/stocks/add with payload: ${JSON.stringify(payload)}`
      );

      const response = await axios.post<IngestionTriggerResponse>(
        `${addingStocksUrl}/stocks/add`,
        payload,
        {
          headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
        }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(`Error triggering external ingestion: ${error?.message || error}`);
      throw new InternalServerErrorException(
        `Failed to trigger stock ingestion: ${
          error?.response?.data?.message || error.message
        }`
      );
    }
  }

  async getExternalIngestionStatus(jobId: number): Promise<IngestionStatusResponse> {
    const addingStocksUrl = this.configService.get<string>('ADDING_STOCKS_URL');
    const apiKey = this.configService.get<string>('ADDING_STOCKS_API_SECRET_KEY');
    if (!addingStocksUrl) {
      throw new InternalServerErrorException('ADDING_STOCKS_URL not configured');
    }

    try {
      const response = await axios.get<IngestionStatusResponse>(
        `${addingStocksUrl}/stocks/status/${jobId}`,
        { headers: { 'x-api-key': apiKey } }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error fetching ingestion status for job ${jobId}: ${error?.message || error}`
      );
      throw new InternalServerErrorException(
        `Failed to fetch ingestion status: ${
          error?.response?.data?.message || error.message
        }`
      );
    }
  }

  async getStockIngestionJobs(
    requestedBy: string,
    limit = 500,
    auditedRequestIds: number[] = []
  ): Promise<StockIngestionJobProgress[]> {
    const safeLimit = Math.max(1, Math.min(limit, 100));
    const semanticViewName =
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_INGESTION_JOB_PROGRESS;

    const parseRequestedTickers = (value: unknown): string[] => {
      if (value === null || value === undefined) return [];
      if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
        return parseRequestedTickers(value.toString('utf8'));
      }
      if (Array.isArray(value)) return value.map(String).filter(Boolean);
      if (typeof value !== 'string') return [];
      const normalized = value.trim();
      if (!normalized.startsWith('{') || !normalized.endsWith('}')) {
        return normalized ? [normalized] : [];
      }
      const inner = normalized.slice(1, -1).trim();
      if (!inner) return [];
      return inner
        .split(',')
        .map((t) => t.trim().replace(/^"(.*)"$/, '$1'))
        .filter(Boolean);
    };

    const parseTerminalFlag = (value: unknown): boolean => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return value === 1;
      if (typeof value === 'string') return value === '1' || value.toLowerCase() === 'true';
      return false;
    };

    this.logger.log(`Getting stock ingestion jobs for requested by: ${requestedBy}`);

    let result: Awaited<ReturnType<typeof this.database.execute>>;
    try {
      result = await this.database.execute(sql`
        SELECT
          request_id, portfolio_id, requested_tickers,
          requested_canonical_tickers AS canonical_tickers_src,
          child_jobs_total, child_jobs_started, child_jobs_succeeded,
          child_jobs_failed, child_jobs_running, overall_status, core_status,
          ai_status, active_stage, progress_pct, ui_message, is_terminal,
          created_at, updated_at, completed_at
        FROM ${sql.raw(semanticViewName)}
        WHERE requested_by = ${requestedBy}
        ORDER BY updated_at DESC, request_id DESC
        LIMIT ${safeLimit}
      `);
    } catch (error) {
      this.logger.error(
        `Failed to query stock ingestion jobs from ${semanticViewName}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      throw new InternalServerErrorException('Failed to load stock ingestion jobs');
    }

    const jobs = result.rows.map((row) => {
      const typedRow = row as Record<string, unknown>;
      return {
        request_id: Number(typedRow.request_id),
        portfolio_id:
          typedRow.portfolio_id === null || typedRow.portfolio_id === undefined
            ? null
            : Number(typedRow.portfolio_id),
        requested_tickers: parseRequestedTickers(
          readPgRowField(typedRow, 'requested_tickers', 'requestedTickers')
        ),
        canonical_tickers: parseRequestedTickers(
          readPgRowField(
            typedRow,
            'canonical_tickers_src',
            'requested_canonical_tickers',
            'requestedCanonicalTickers',
            'canonical_tickers'
          )
        ),
        child_jobs_total: Number(typedRow.child_jobs_total ?? 0),
        child_jobs_started: Number(typedRow.child_jobs_started ?? 0),
        child_jobs_succeeded: Number(typedRow.child_jobs_succeeded ?? 0),
        child_jobs_failed: Number(typedRow.child_jobs_failed ?? 0),
        child_jobs_running: Number(typedRow.child_jobs_running ?? 0),
        overall_status:
          typedRow.overall_status == null ? null : String(typedRow.overall_status),
        core_status:
          typedRow.core_status == null ? null : String(typedRow.core_status),
        ai_status:
          typedRow.ai_status == null ? null : String(typedRow.ai_status),
        active_stage:
          typedRow.active_stage == null ? null : String(typedRow.active_stage),
        progress_pct:
          typedRow.progress_pct == null ? null : Number(typedRow.progress_pct),
        ui_message:
          typedRow.ui_message == null ? null : String(typedRow.ui_message),
        is_terminal: parseTerminalFlag(typedRow.is_terminal),
        created_at: String(typedRow.created_at),
        updated_at: String(typedRow.updated_at),
        completed_at:
          typedRow.completed_at == null ? null : String(typedRow.completed_at),
        original_input_tickers: [],
        execution_tickers: [],
      } satisfies StockIngestionJobProgress;
    });

    const auditRequestIdSet = new Set(
      auditedRequestIds.filter((id) => Number.isFinite(id) && id > 0)
    );
    if (auditRequestIdSet.size > 0) {
      await this.stampAndNotifyCompletedIngestionJobs(jobs, requestedBy, auditRequestIdSet);
      await this.notifyFailedIngestionJobs(jobs, requestedBy, auditRequestIdSet);
    }

    return jobs;
  }

  // ---------------------------------------------------------------------------
  // Private helpers — mutations
  // ---------------------------------------------------------------------------

  private validateUpdateRequest(
    portfolioId: number,
    stockId: number,
    updateRequest: UpdatePortfolioStockQuantityRequest
  ): void {
    if (!portfolioId) throw new BadRequestException('Portfolio ID is required');
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (updateRequest.quantity === null || updateRequest.quantity === undefined) {
      throw new BadRequestException('Quantity is required');
    }
    if (updateRequest.quantity < 0) {
      throw new BadRequestException('Quantity cannot be negative');
    }
  }

  private async getExistingPortfolioStock(
    portfolioId: number,
    stockId: number
  ): Promise<{
    portfolio_id: number;
    stock_id: number;
    avg_buy_price: number;
    currency_code: string;
  }> {
    const existingRow = await this.queryEngine.executeSql<{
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

  private async getExistingPortfolioStockForGlobalUpdate(
    preferredPortfolioId: number,
    stockId: number
  ): Promise<{
    portfolio_id: number;
    stock_id: number;
    avg_buy_price: number;
    currency_code: string;
  }> {
    try {
      return await this.getExistingPortfolioStock(preferredPortfolioId, stockId);
    } catch {
      const anyActiveRow = await this.queryEngine.executeSql<{
        portfolio_id: number;
        stock_id: number;
        avg_buy_price: number;
        currency_code: string;
      }>`
        SELECT portfolio_id, stock_id, avg_buy_price, currency_code
        FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        WHERE stock_id = ${stockId}
          AND (action IS NULL OR LOWER(COALESCE(action, '')) != 'delete')
        ORDER BY last_updated DESC
        LIMIT 1
      `;

      if (!anyActiveRow.rows.length) {
        throw new BadRequestException(`No active holdings found for stock_id ${stockId}`);
      }
      return anyActiveRow.rows[0];
    }
  }

  private async doUpdatePortfolioStock(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockQuantityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
      SET quantity = ${quantity}, last_updated = CURRENT_TIMESTAMP
      WHERE portfolio_id = ${existing.portfolio_id} AND stock_id = ${existing.stock_id}
      RETURNING portfolio_stock_id, portfolio_id, stock_id, quantity, last_updated
    `;
    return updateResult.rows[0];
  }

  private async doUpdatePortfolioStockQuantityByStockIdGlobally(
    stockId: number,
    quantity: number,
    preferredPortfolioIdForResponse: number,
    requestingUserId: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    const updateResult = await this.queryEngine
      .executeSql<UpdatePortfolioStockQuantityResponse>`
      UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
      SET quantity = ${quantity}, last_updated = CURRENT_TIMESTAMP
      WHERE ps.stock_id = ${stockId}
        AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
      RETURNING ps.portfolio_stock_id, ps.portfolio_id, ps.stock_id, ps.quantity, ps.last_updated
    `;

    if (!updateResult.rows.length) {
      throw new BadRequestException(`No active holdings found for stock_id ${stockId}`);
    }

    this.logger.warn(
      `portfolio_stocks: quantity=${quantity} applied to stock_id=${stockId} for ${updateResult.rows.length} row(s); requestedByUserId=${requestingUserId}`
    );

    const preferred = updateResult.rows.find(
      (r) => r.portfolio_id === preferredPortfolioIdForResponse
    );
    return (preferred ?? updateResult.rows[0]) as UpdatePortfolioStockQuantityResponse;
  }

  private async handleUpdateError(
    error: unknown,
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.error('Error updating portfolio stock quantity:', error);

    if (
      error instanceof BadRequestException ||
      error instanceof ForbiddenException
    ) {
      throw error;
    }

    const dbError = this.extractDatabaseError(error);

    if (dbError) {
      if (dbError.code === '42501') {
        throw new InternalServerErrorException(
          'Database permission denied. Please grant INSERT permission on ingest_db.portfolio_stocks table to the database user.'
        );
      }
      if (dbError.code === '23505') {
        return this.handleSequenceSyncError(existing, quantity, dbError);
      }
      throw new InternalServerErrorException(
        `Database error: ${dbError.message || 'Unknown database error'} (Code: ${dbError.code})`
      );
    }

    if (this.isDrizzleError(error)) {
      throw new InternalServerErrorException(
        `Failed to update portfolio stock quantity: ${error.message}`
      );
    }

    throw new InternalServerErrorException(
      'An unexpected error occurred while updating portfolio stock quantity'
    );
  }

  private extractDatabaseError(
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

  private isDrizzleError(error: unknown): error is { message: string } {
    return (
      error !== null &&
      typeof error === 'object' &&
      'message' in error &&
      typeof (error as any).message === 'string'
    );
  }

  private async handlePortfolioSequenceSyncError(
    userId: number,
    name: string,
    requestedBy: string,
    tickers: string[],
    dbError: any
  ): Promise<any> {
    this.logger.warn(
      'Portfolio ID sequence is out of sync. Attempting to fix automatically...'
    );
    try {
      await this.syncPortfolioSequence();
      this.logger.log('Sequence fixed successfully. Retrying create...');
      return await this.createPortfolio(userId, name, requestedBy, tickers);
    } catch (retryError: unknown) {
      this.logger.error('Failed to fix sequence and retry creation:', retryError);
      throw new InternalServerErrorException(
        `Failed to create portfolio after sequence sync: ${
          dbError.message || 'Unknown error'
        }`
      );
    }
  }

  private async syncPortfolioSequence(): Promise<void> {
    const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_portfolio_id_seq`;
    const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO;
    await this.queryEngine.executeSql`
      SELECT setval('${sql.raw(sequenceName)}', (SELECT COALESCE(MAX(portfolio_id), 0) + 1 FROM ${sql.raw(tableName)}), false)
    `;
  }

  private async handleSequenceSyncError(
    existing: {
      portfolio_id: number;
      stock_id: number;
      avg_buy_price: number;
      currency_code: string;
    },
    quantity: number,
    dbError: { code?: string; message?: string; detail?: string }
  ): Promise<UpdatePortfolioStockQuantityResponse> {
    this.logger.warn(
      'Portfolio stock ID sequence is out of sync. Attempting to fix automatically...'
    );
    try {
      await this.syncPortfolioStockSequence();
      this.logger.log('Sequence fixed successfully. Retrying insert...');
      return await this.doUpdatePortfolioStock(existing, quantity);
    } catch (retryError: unknown) {
      this.logger.error('Failed to fix sequence and retry:', retryError);
      throw new InternalServerErrorException(
        `Duplicate key error: ${
          dbError.detail || dbError.message || 'The portfolio_stock_id sequence may be out of sync.'
        }`
      );
    }
  }

  private async syncPortfolioStockSequence(): Promise<void> {
    const sequenceName = `${SCHEMA_NAMES.INGEST_DB}.portfolio_stocks_portfolio_stock_id_seq`;
    const tableName = TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS;
    await this.queryEngine.executeSql`
      SELECT setval('${sql.raw(sequenceName)}', (SELECT COALESCE(MAX(portfolio_stock_id), 0) + 1 FROM ${sql.raw(tableName)}), false)
    `;
  }

  // ---------------------------------------------------------------------------
  // Private helpers — ingestion
  // ---------------------------------------------------------------------------

  private isCoreIngestionComplete(job: StockIngestionJobProgress): boolean {
    const coreStatus = (job.core_status || '').trim().toLowerCase();
    const overallStatus = (job.overall_status || '').trim().toLowerCase();
    const completeStatuses = new Set([
      'complete', 'completed', 'success', 'succeeded', 'done',
    ]);
    return (
      completeStatuses.has(coreStatus) ||
      (job.is_terminal && completeStatuses.has(overallStatus))
    );
  }

  private isCoreIngestionFailed(job: StockIngestionJobProgress): boolean {
    const coreStatus = (job.core_status || '').trim().toLowerCase();
    const overallStatus = (job.overall_status || '').trim().toLowerCase();
    const failedStatuses = new Set(['fail', 'failed', 'failure', 'error']);
    return (
      failedStatuses.has(coreStatus) ||
      (job.is_terminal && failedStatuses.has(overallStatus))
    );
  }

  private getIngestionJobIdentifiers(job: StockIngestionJobProgress): string[] {
    return [
      ...(job.requested_tickers || []),
      ...(job.canonical_tickers || []),
      ...(job.original_input_tickers || []),
      ...(job.execution_tickers || []),
    ]
      .map((ticker) => normalizePortfolioSymbol(ticker))
      .filter(Boolean)
      .filter((ticker, index, all) => all.indexOf(ticker) === index);
  }

  private async getNewStockAuditRowsForIdentifiers(
    identifiers: string[]
  ): Promise<
    {
      stockId: number | null;
      requestedTicker: string | null;
      ticker: string | null;
      canonicalTicker: string | null;
      companyName: string | null;
    }[]
  > {
    const uniqueIdentifiers = [...new Set(identifiers.filter(Boolean))];
    if (uniqueIdentifiers.length === 0) return [];

    const result = await this.queryEngine.executeSql<{
      stock_id: number;
      ticker: string | null;
      canonical_ticker: string | null;
      company_name: string | null;
    }>`
      SELECT DISTINCT ON (stock_id)
        stock_id, ticker, canonical_ticker, company_name
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
      WHERE UPPER(TRIM(COALESCE(ticker, ''))) IN (${sql.join(
        uniqueIdentifiers.map((t) => sql`${t}`),
        sql`, `
      )})
         OR UPPER(TRIM(COALESCE(canonical_ticker, ''))) IN (${sql.join(
           uniqueIdentifiers.map((t) => sql`${t}`),
           sql`, `
         )})
      ORDER BY stock_id, price_date DESC NULLS LAST
    `;

    const matchedKeys = new Set<string>();
    const rows: {
      stockId: number | null;
      requestedTicker: string | null;
      ticker: string | null;
      canonicalTicker: string | null;
      companyName: string | null;
    }[] = result.rows.map((row) => {
      const tickerKey = normalizePortfolioSymbol(row.ticker);
      const canonicalKey = normalizePortfolioSymbol(row.canonical_ticker);
      if (tickerKey) matchedKeys.add(tickerKey);
      if (canonicalKey) matchedKeys.add(canonicalKey);
      return {
        stockId: Number(row.stock_id),
        requestedTicker: row.canonical_ticker || row.ticker || null,
        ticker: row.ticker,
        canonicalTicker: row.canonical_ticker,
        companyName: row.company_name,
      };
    });

    for (const identifier of uniqueIdentifiers) {
      if (!matchedKeys.has(identifier)) {
        rows.push({
          stockId: null,
          requestedTicker: identifier,
          ticker: null,
          canonicalTicker: null,
          companyName: null,
        });
      }
    }
    return rows;
  }

  private async stampAndNotifyCompletedIngestionJobs(
    jobs: StockIngestionJobProgress[],
    requestedBy: string,
    auditRequestIds: Set<number>
  ): Promise<void> {
    const completedJobs = jobs.filter(
      (job) =>
        auditRequestIds.has(job.request_id) &&
        job.portfolio_id != null &&
        Number(job.portfolio_id) > 0 &&
        this.isCoreIngestionComplete(job)
    );
    if (completedJobs.length === 0) return;

    const userInfo = await this.supportMailService.getUserInfoByEmail(requestedBy);

    for (const job of completedJobs) {
      const uniqueIdentifiers = this.getIngestionJobIdentifiers(job);
      if (uniqueIdentifiers.length === 0 || job.portfolio_id == null) continue;

      try {
        const updateResult = await this.queryEngine.executeSql<{
          stock_id: number;
          ticker: string | null;
          canonical_ticker: string | null;
          company_name: string | null;
        }>`
          WITH requested_stocks AS (
            SELECT DISTINCT ON (stock_id)
              stock_id, ticker, canonical_ticker, company_name
            FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
            WHERE UPPER(TRIM(COALESCE(ticker, ''))) IN (${sql.join(
              uniqueIdentifiers.map((t) => sql`${t}`),
              sql`, `
            )})
               OR UPPER(TRIM(COALESCE(canonical_ticker, ''))) IN (${sql.join(
                 uniqueIdentifiers.map((t) => sql`${t}`),
                 sql`, `
               )})
            ORDER BY stock_id, price_date DESC NULLS LAST
          )
          UPDATE ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
          SET actioned_by = ${userInfo.fullName}
          FROM requested_stocks rs
          WHERE ps.portfolio_id = ${Number(job.portfolio_id)}
            AND ps.stock_id = rs.stock_id
            AND TRIM(COALESCE(ps.actioned_by, '')) = ''
          RETURNING ps.stock_id, rs.ticker, rs.canonical_ticker, rs.company_name
        `;

        if (updateResult.rows.length > 0) {
          await this.supportMailService.notifyNewStocksAdded({
            stocks: updateResult.rows.map((row) => ({
              stockId: Number(row.stock_id),
              ticker: row.ticker,
              canonicalTicker: row.canonical_ticker,
              companyName: row.company_name,
            })),
            portfolioId: Number(job.portfolio_id),
            userFullName: userInfo.fullName,
            userEmail: userInfo.email || requestedBy,
          });
        }
      } catch (error) {
        this.logger.error(
          `Failed to stamp actioned_by / notify for ingestion request ${job.request_id}:`,
          error
        );
      }
    }
  }

  private async notifyFailedIngestionJobs(
    jobs: StockIngestionJobProgress[],
    requestedBy: string,
    auditRequestIds: Set<number>
  ): Promise<void> {
    const failedJobs = jobs.filter(
      (job) =>
        auditRequestIds.has(job.request_id) &&
        this.isCoreIngestionFailed(job) &&
        !this.alertedFailedIngestionRequestIds.has(job.request_id)
    );
    if (failedJobs.length === 0) return;

    const userInfo = await this.supportMailService.getUserInfoByEmail(requestedBy);

    for (const job of failedJobs) {
      const identifiers = this.getIngestionJobIdentifiers(job);
      const stocks =
        identifiers.length > 0
          ? await this.getNewStockAuditRowsForIdentifiers(identifiers)
          : [
              {
                stockId: null,
                requestedTicker: `Request ${job.request_id}`,
                ticker: null,
                canonicalTicker: null,
                companyName: null,
              },
            ];

      await this.supportMailService.notifyNewStocksAddFailed({
        stocks,
        portfolioId: job.portfolio_id,
        userFullName: userInfo.fullName,
        userEmail: userInfo.email || requestedBy,
        status: job.core_status || job.overall_status,
        message: job.ui_message,
      });

      this.alertedFailedIngestionRequestIds.add(job.request_id);
    }
  }

  // ---------------------------------------------------------------------------
  // Private helpers — symbol resolution
  // ---------------------------------------------------------------------------

  private async findSoftDeletedStocksToRestore(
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

    const result = await this.queryEngine.executeSql<any>`
      SELECT v.stock_id, v.ticker, v.canonical_ticker, v.country_name, v.country_name_display, v.local_currency
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_DETAILS)} v
      WHERE v.portfolio_id = ${portfolioId}
        AND LOWER(COALESCE(v.action, '')) = 'delete'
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

  private async findExistingStocksByIdentifiers(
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

    const result = await this.queryEngine.executeSql<any>`
      SELECT DISTINCT ON (stock_id)
        stock_id, ticker, canonical_ticker, country_name_display AS country_name_display, local_currency
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)}
      WHERE ticker IN (${sql.join(
        allInputStrings.map((t) => sql`${t}`),
        sql`, `
      )})
         OR canonical_ticker IN (${sql.join(
           allInputStrings.map((t) => sql`${t}`),
           sql`, `
         )})
      ORDER BY stock_id, price_date DESC NULLS LAST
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
}
