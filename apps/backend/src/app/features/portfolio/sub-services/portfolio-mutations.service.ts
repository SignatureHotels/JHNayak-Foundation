/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * PortfolioMutationsService — portfolio write operations and stock ingestion orchestration.
 * Helpers live in portfolio-*-helpers.ts siblings in this folder.
 */
import {
  BadRequestException,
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
  buildLatestStocksDetailsLateralJoinSql,
} from './portfolio-query-helpers';
import {
  StockDeleteActionRequest,
  validatePortfolioStockQuantityRequest,
} from './portfolio-mutations.types';
import {
  fetchPortfolioStockWideDefaultsByStockIds,
  resolvePortfolioStockWideDefaults,
} from './portfolio-stock-wide-defaults.helpers';
import {
  findExistingStocksByIdentifiers,
  findSoftDeletedStocksToRestore,
} from './portfolio-stock-resolution.helpers';
import {
  doUpdatePortfolioStockQuantityByStockIdGlobally,
  getExistingPortfolioStockForGlobalUpdate,
  handlePortfolioStockQuantityUpdateError,
  syncPortfolioSequence,
} from './portfolio-quantity-update.helpers';
import { deleteStockViaExternalApi } from './portfolio-stock-delete.helpers';
import {
  loadStockIngestionJobs,
  notifyFailedIngestionJobs,
  notifyIngestionRequested,
  stampAndNotifyCompletedIngestionJobs,
} from './portfolio-ingestion.helpers';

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
            await findExistingStocksByIdentifiers(this.queryEngine,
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
            const wideDefaults = await fetchPortfolioStockWideDefaultsByStockIds(this.queryEngine,
              existing.map((s) => s.stock_id)
            );
            for (const stock of existing) {
              const holding = resolvePortfolioStockWideDefaults(
                wideDefaults,
                stock.stock_id
              );
              await tx.execute(sql`
                INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
                (portfolio_id, stock_id, last_updated, action, quantity, priority, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${portfolioId}, ${stock.stock_id}, NOW(), 'Inactive', ${holding.quantity}, ${holding.priority}, ${holding.avgBuyPrice}, ${
                  stock.currency_code || 'USD'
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
          const softDeletedRestores = await findSoftDeletedStocksToRestore(this.queryEngine,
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

            const restoreWideDefaults =
              await fetchPortfolioStockWideDefaultsByStockIds(this.queryEngine,
                softDeletedRestores.map((s) => s.stock_id)
              );
            for (const stock of softDeletedRestores) {
              const holding = resolvePortfolioStockWideDefaults(
                restoreWideDefaults,
                stock.stock_id
              );
              const restoreResult = await tx.execute(sql`
                INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
                (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, priority, avg_buy_price, currency_code, country_name, country_name_display)
                VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
                  restoreAuditUser?.fullName || 'Unknown User'
                }, ${holding.quantity}, ${holding.priority}, ${holding.avgBuyPrice}, ${stock.currency_code || 'USD'}, ${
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

    const softDeletedRestores = await findSoftDeletedStocksToRestore(this.queryEngine,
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
      await findExistingStocksByIdentifiers(this.queryEngine,tickers, catalogIds, canonicalTickers);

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

    const wideDefaults = await fetchPortfolioStockWideDefaultsByStockIds(this.queryEngine,[
      ...softDeletedRestores.map((s) => s.stock_id),
      ...existingToUpsert.map((s) => s.stock_id),
    ]);

    for (const stock of softDeletedRestores) {
      const holding = resolvePortfolioStockWideDefaults(
        wideDefaults,
        stock.stock_id
      );
      const restoreResult = await this.database.execute(sql`
        INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
        (portfolio_id, stock_id, last_updated, action, actioned_by, quantity, priority, avg_buy_price, currency_code, country_name, country_name_display)
        VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${
          restoreAuditUser?.fullName || 'Unknown User'
        }, ${holding.quantity}, ${holding.priority}, ${holding.avgBuyPrice}, ${stock.currency_code || 'USD'}, ${stock.country_name || null}, ${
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
        const holding = resolvePortfolioStockWideDefaults(
          wideDefaults,
          stock.stock_id
        );
        await this.database.execute(sql`
          INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
          (portfolio_id, stock_id, last_updated, action, quantity, priority, avg_buy_price, currency_code, country_name, country_name_display)
          VALUES (${id}, ${stock.stock_id}, NOW(), 'Inactive', ${holding.quantity}, ${holding.priority}, ${holding.avgBuyPrice}, ${
            stock.currency_code || 'USD'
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
    validatePortfolioStockQuantityRequest(portfolioId, stockId, updateRequest);
    await this.helper.assertPortfolioWriteAllowed(portfolioId, requestingUserId, role);

    const existing = await getExistingPortfolioStockForGlobalUpdate(this.queryEngine,
      portfolioId,
      stockId
    );

    try {
      return await doUpdatePortfolioStockQuantityByStockIdGlobally(this.queryEngine, this.logger,
        stockId,
        updateRequest.quantity,
        portfolioId,
        requestingUserId
      );
    } catch (error: unknown) {
      return handlePortfolioStockQuantityUpdateError(this.logger, this.queryEngine,error, existing, updateRequest.quantity);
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
      return (await deleteStockViaExternalApi(
        this.stockDeleteDeps(),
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
        AND LOWER(ps.action) IS DISTINCT FROM 'delete'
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
        AND LOWER(ps.action) IS DISTINCT FROM 'delete'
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
      return deleteStockViaExternalApi(
        this.stockDeleteDeps(),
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
          SELECT s.ticker, sd.local_currency AS currency_code, sd.country_name
          FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
          ${buildLatestStocksDetailsLateralJoinSql('s.stock_id')}
          WHERE s.stock_id = ${stockId}
          LIMIT 1
        `);

        if (stockResult.rows.length > 0) {
          const stock = stockResult.rows[0];
          const primaryPortfolioId = portfolioIds[0];
          const holding = resolvePortfolioStockWideDefaults(
            await fetchPortfolioStockWideDefaultsByStockIds(this.queryEngine, [stockId]),
            stockId
          );
          await tx.execute(sql`
            INSERT INTO ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)}
            (portfolio_id, stock_id, quantity, priority, avg_buy_price, currency_code, country_name, action, last_updated)
            VALUES (${primaryPortfolioId}, ${stockId}, ${holding.quantity}, ${holding.priority}, ${holding.avgBuyPrice}, ${stock.currency_code}, ${stock.country_name}, 'Active', NOW())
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
    return deleteStockViaExternalApi(
      this.stockDeleteDeps(),
      stockId,
      undefined,
      requestingUserId
    );
  }

  async updateStockActionSystemWide(
    stockId: number,
    updateRequest: UpdatePortfolioStockActionRequest,
    requestingUserId: number
  ): Promise<{ success: boolean; count: number }> {
    if (!stockId) throw new BadRequestException('Stock ID is required');
    if (!updateRequest.action) throw new BadRequestException('Action is required');

    if (updateRequest.action === 'Delete') {
      return deleteStockViaExternalApi(
        this.stockDeleteDeps(),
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
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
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

      await notifyIngestionRequested(
        { supportMailService: this.supportMailService, logger: this.logger },
        requestedBy,
        portfolioId,
        tickers,
        catalogIds,
        canonicalTickers,
        response.data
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
    const jobs = await loadStockIngestionJobs(
      this.database,
      this.logger,
      requestedBy,
      limit
    );

    const auditRequestIdSet = new Set(
      auditedRequestIds.filter((id) => Number.isFinite(id) && id > 0)
    );
    if (auditRequestIdSet.size > 0) {
      const ingestionDeps = {
        queryEngine: this.queryEngine,
        supportMailService: this.supportMailService,
        logger: this.logger,
      };
      await stampAndNotifyCompletedIngestionJobs(
        ingestionDeps,
        jobs,
        requestedBy,
        auditRequestIdSet
      );
      await notifyFailedIngestionJobs(
        {
          ...ingestionDeps,
          alertedFailedIngestionRequestIds: this.alertedFailedIngestionRequestIds,
        },
        jobs,
        requestedBy,
        auditRequestIdSet
      );
    }

    return jobs;
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private stockDeleteDeps() {
    return {
      queryEngine: this.queryEngine,
      configService: this.configService,
      supportMailService: this.supportMailService,
      logger: this.logger,
    };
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
      await syncPortfolioSequence(this.queryEngine);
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
}
