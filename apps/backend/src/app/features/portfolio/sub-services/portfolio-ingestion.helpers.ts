import { InternalServerErrorException, Logger } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { QueryEngine } from '../../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
  VIEW_NAMES,
} from '../../../common/database/constants';
import {
  IngestionTriggerResponse,
  StockIngestionJobProgress,
} from '@ef-workspace/shared-utility';
import { SupportMailService } from '../supportmail.service';
import { readPgRowField, normalizePortfolioSymbol } from './portfolio-query-helpers';
import {
  IngestionPendingStockRow,
  IngestionRequestStockRow,
} from './portfolio-mutations.types';

export function resolveIngestionRequestId(
  response: IngestionTriggerResponse
): number | undefined {
  const extended = response as IngestionTriggerResponse & { request_id?: unknown };
  const raw = response.job_id ?? extended.request_id;
  const id = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(id) && id > 0 ? id : undefined;
}

export function buildIngestionRequestStockRows(
  tickers: string[] = [],
  canonicalTickers: string[] = [],
  catalogIds: string[] = [],
  response?: IngestionTriggerResponse
): IngestionPendingStockRow[] {
  const seen = new Set<string>();
  const rows: IngestionPendingStockRow[] = [];

  const push = (requestedTicker: string, canonicalTicker?: string) => {
    const label = (requestedTicker || '').trim();
    if (!label) return;
    const key = normalizePortfolioSymbol(canonicalTicker || label);
    if (!key || seen.has(key)) return;
    seen.add(key);
    rows.push({
      stockId: null,
      requestedTicker: label,
      ticker: label,
      canonicalTicker: canonicalTicker?.trim() || label,
      companyName: null,
    });
  };

  const listingCount = Math.max(tickers.length, canonicalTickers.length);
  for (let i = 0; i < listingCount; i++) {
    const listing = (tickers[i] || '').trim();
    const canonical = (canonicalTickers[i] || '').trim();
    push(listing || canonical, canonical || listing);
  }

  const hasListingIdentifiers =
    tickers.some((t) => (t || '').trim()) ||
    canonicalTickers.some((t) => (t || '').trim());

  // catalog_ids are used for ingestion API calls; skip them in support emails when
  // tickers/canonical_tickers already describe the same user selection.
  if (!hasListingIdentifiers) {
    for (const catalogId of catalogIds) {
      const id = String(catalogId ?? '').trim();
      if (id) push(id, id);
    }
  }

  if (rows.length === 0 && response) {
    const responseTickers = response.tickers || [];
    const responseCanonicalTickers = response.canonical_tickers || [];
    const hasResponseListingIdentifiers =
      responseTickers.some((t) => String(t ?? '').trim()) ||
      responseCanonicalTickers.some((t) => String(t ?? '').trim());

    for (const ticker of responseTickers) {
      push(String(ticker).trim());
    }
    for (const canonical of responseCanonicalTickers) {
      push(String(canonical).trim(), String(canonical).trim());
    }
    if (!hasResponseListingIdentifiers) {
      for (const catalogId of response.catalog_ids || []) {
        const id = String(catalogId ?? '').trim();
        if (id) push(id, id);
      }
    }
  }

  return rows;
}

export function isCoreIngestionComplete(job: StockIngestionJobProgress): boolean {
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

export function isCoreIngestionFailed(job: StockIngestionJobProgress): boolean {
  const coreStatus = (job.core_status || '').trim().toLowerCase();
  const overallStatus = (job.overall_status || '').trim().toLowerCase();
  const failedStatuses = new Set(['fail', 'failed', 'failure', 'error']);
  return (
    failedStatuses.has(coreStatus) ||
    (job.is_terminal && failedStatuses.has(overallStatus))
  );
}

export function getIngestionJobIdentifiers(job: StockIngestionJobProgress): string[] {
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

export function parseIngestionRequestedTickers(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
    return parseIngestionRequestedTickers(value.toString('utf8'));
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
}

export function parseIngestionTerminalFlag(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') return value === '1' || value.toLowerCase() === 'true';
  return false;
}

export function mapIngestionJobRow(row: Record<string, unknown>): StockIngestionJobProgress {
  return {
    request_id: Number(row.request_id),
    portfolio_id:
      row.portfolio_id === null || row.portfolio_id === undefined
        ? null
        : Number(row.portfolio_id),
    requested_tickers: parseIngestionRequestedTickers(
      readPgRowField(row, 'requested_tickers', 'requestedTickers')
    ),
    canonical_tickers: parseIngestionRequestedTickers(
      readPgRowField(
        row,
        'canonical_tickers_src',
        'requested_canonical_tickers',
        'requestedCanonicalTickers',
        'canonical_tickers'
      )
    ),
    child_jobs_total: Number(row.child_jobs_total ?? 0),
    child_jobs_started: Number(row.child_jobs_started ?? 0),
    child_jobs_succeeded: Number(row.child_jobs_succeeded ?? 0),
    child_jobs_failed: Number(row.child_jobs_failed ?? 0),
    child_jobs_running: Number(row.child_jobs_running ?? 0),
    overall_status:
      row.overall_status == null ? null : String(row.overall_status),
    core_status:
      row.core_status == null ? null : String(row.core_status),
    ai_status:
      row.ai_status == null ? null : String(row.ai_status),
    active_stage:
      row.active_stage == null ? null : String(row.active_stage),
    progress_pct:
      row.progress_pct == null ? null : Number(row.progress_pct),
    ui_message:
      row.ui_message == null ? null : String(row.ui_message),
    is_terminal: parseIngestionTerminalFlag(row.is_terminal),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    completed_at:
      row.completed_at == null ? null : String(row.completed_at),
    original_input_tickers: [],
    execution_tickers: [],
  } satisfies StockIngestionJobProgress;
}

export async function getNewStockAuditRowsForIdentifiers(
  queryEngine: QueryEngine,
  identifiers: string[]
): Promise<IngestionRequestStockRow[]> {
  const uniqueIdentifiers = [...new Set(identifiers.filter(Boolean))];
  if (uniqueIdentifiers.length === 0) return [];

  const result = await queryEngine.executeSql<{
    stock_id: number;
    ticker: string | null;
    canonical_ticker: string | null;
    company_name: string | null;
  }>`
    SELECT stock_id, ticker, canonical_ticker, company_name
    FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
    WHERE UPPER(TRIM(COALESCE(ticker, ''))) IN (${sql.join(
      uniqueIdentifiers.map((t) => sql`${t}`),
      sql`, `
    )})
       OR UPPER(TRIM(COALESCE(canonical_ticker, ''))) IN (${sql.join(
         uniqueIdentifiers.map((t) => sql`${t}`),
         sql`, `
       )})
  `;

  const matchedKeys = new Set<string>();
  const rows: IngestionRequestStockRow[] = result.rows.map((row) => {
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

export async function stampAndNotifyCompletedIngestionJobs(
  deps: {
    queryEngine: QueryEngine;
    supportMailService: SupportMailService;
    logger: Logger;
  },
  jobs: StockIngestionJobProgress[],
  requestedBy: string,
  auditRequestIds: Set<number>
): Promise<void> {
  const completedJobs = jobs.filter(
    (job) =>
      auditRequestIds.has(job.request_id) &&
      job.portfolio_id != null &&
      Number(job.portfolio_id) > 0 &&
      isCoreIngestionComplete(job)
  );
  if (completedJobs.length === 0) return;

  const userInfo = await deps.supportMailService.getUserInfoByEmail(requestedBy);

  for (const job of completedJobs) {
    const uniqueIdentifiers = getIngestionJobIdentifiers(job);
    if (uniqueIdentifiers.length === 0 || job.portfolio_id == null) continue;

    try {
      const updateResult = await deps.queryEngine.executeSql<{
        stock_id: number;
        ticker: string | null;
        canonical_ticker: string | null;
        company_name: string | null;
      }>`
        WITH requested_stocks AS (
          SELECT stock_id, ticker, canonical_ticker, company_name
          FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
          WHERE UPPER(TRIM(COALESCE(ticker, ''))) IN (${sql.join(
            uniqueIdentifiers.map((t) => sql`${t}`),
            sql`, `
          )})
             OR UPPER(TRIM(COALESCE(canonical_ticker, ''))) IN (${sql.join(
               uniqueIdentifiers.map((t) => sql`${t}`),
               sql`, `
             )})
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
        await deps.supportMailService.notifyNewStocksAdded({
          stocks: updateResult.rows.map((row) => ({
            stockId: Number(row.stock_id),
            ticker: row.ticker,
            canonicalTicker: row.canonical_ticker,
            companyName: row.company_name,
          })),
          portfolioId: Number(job.portfolio_id),
          userFullName: userInfo.fullName,
          userEmail: userInfo.email || requestedBy,
          requestId: job.request_id,
        });
      }
    } catch (error) {
      deps.logger.error(
        `Failed to stamp actioned_by / notify for ingestion request ${job.request_id}:`,
        error
      );
    }
  }
}

export async function notifyFailedIngestionJobs(
  deps: {
    queryEngine: QueryEngine;
    supportMailService: SupportMailService;
    logger: Logger;
    alertedFailedIngestionRequestIds: Set<number>;
  },
  jobs: StockIngestionJobProgress[],
  requestedBy: string,
  auditRequestIds: Set<number>
): Promise<void> {
  const failedJobs = jobs.filter(
    (job) =>
      auditRequestIds.has(job.request_id) &&
      isCoreIngestionFailed(job) &&
      !deps.alertedFailedIngestionRequestIds.has(job.request_id)
  );
  if (failedJobs.length === 0) return;

  const userInfo = await deps.supportMailService.getUserInfoByEmail(requestedBy);

  for (const job of failedJobs) {
    const identifiers = getIngestionJobIdentifiers(job);
    const stocks =
      identifiers.length > 0
        ? await getNewStockAuditRowsForIdentifiers(deps.queryEngine, identifiers)
        : [
            {
              stockId: null,
              requestedTicker: `Request ${job.request_id}`,
              ticker: null,
              canonicalTicker: null,
              companyName: null,
            },
          ];

    await deps.supportMailService.notifyNewStocksAddFailed({
      stocks,
      portfolioId: job.portfolio_id,
      userFullName: userInfo.fullName,
      userEmail: userInfo.email || requestedBy,
      status: job.core_status || job.overall_status,
      message: job.ui_message,
      requestId: job.request_id,
    });

    deps.alertedFailedIngestionRequestIds.add(job.request_id);
  }
}

export async function notifyIngestionRequested(
  deps: {
    supportMailService: SupportMailService;
    logger: Logger;
  },
  requestedBy: string,
  portfolioId: number | undefined,
  tickers: string[] | undefined,
  catalogIds: string[] | undefined,
  canonicalTickers: string[] | undefined,
  response: IngestionTriggerResponse
): Promise<void> {
  const stocks = buildIngestionRequestStockRows(
    tickers,
    canonicalTickers,
    catalogIds,
    response
  );
  if (stocks.length === 0) return;

  try {
    const userInfo =
      await deps.supportMailService.getUserInfoByEmail(requestedBy);
    await deps.supportMailService.notifyNewStocksAddRequested({
      stocks,
      portfolioId: portfolioId ?? null,
      userFullName: userInfo.fullName,
      userEmail: userInfo.email || requestedBy,
      requestId: resolveIngestionRequestId(response),
      status: response.status,
      message: response.message,
    });
  } catch (error) {
    deps.logger.error(
      'Failed to send new stock add requested notification:',
      error
    );
  }
}

export async function loadStockIngestionJobs(
  database: NodePgDatabase,
  logger: Logger,
  requestedBy: string,
  limit: number
): Promise<StockIngestionJobProgress[]> {
  const safeLimit = Math.max(1, Math.min(limit, 100));
  const semanticViewName =
    VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_INGESTION_JOB_PROGRESS;

  logger.log(`Getting stock ingestion jobs for requested by: ${requestedBy}`);

  try {
    const result = await database.execute(sql`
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

    return result.rows.map((row) =>
      mapIngestionJobRow(row as Record<string, unknown>)
    );
  } catch (error) {
    logger.error(
      `Failed to query stock ingestion jobs from ${semanticViewName}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
    throw new InternalServerErrorException('Failed to load stock ingestion jobs');
  }
}
