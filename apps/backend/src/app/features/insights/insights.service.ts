import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import {
  StocksIndicators,
  InstrumentPrices,
  ForexRates,
  BenchmarkHistory,
  InstrumentCorrelationMatrixLatest,
  StockVsBenchmarkVolatility,
  StocksUpcomingEvents,
  StocksDriverAnalysis,
  StocksInsightsAiSummary,
  StocksDetails,
  StocksEvents,
  StocksPriceVolatility,
  PaginatedResponse,
  PortfolioStocksMarketAlerts,
  PortfolioStocksMarketNews,
  StocksMarketAlerts,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, TABLE_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { buildLatestStocksDetailsLateralJoinSql } from '../portfolio/sub-services/portfolio-query-helpers';
import { sql, type SQL } from 'drizzle-orm';
import { applyYfinancePriceDataConfig } from '../../common/yfinance-price-data.config';
import axios from 'axios';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../common/redis/redis.constants';

/** Tab / filter for `vw_stock_causality_news_feed` (see product spec). */
const CAUSALITY_NEWS_FEED_TABS = [
  'direct',
  'google',
  'bing',
  'yahoo',
  'ir',
  'exchange',
  /** Exchange + issuer IR / newsroom (Chatroom “Announcements”). */
  'announcements',
  'market_news',
  'events',
] as const;

type CausalityNewsFeedTab = (typeof CAUSALITY_NEWS_FEED_TABS)[number];

function parseCausalityNewsFeedTab(tab: string | undefined): CausalityNewsFeedTab {
  const normalized = (tab ?? 'direct').trim().toLowerCase();
  if (
    (CAUSALITY_NEWS_FEED_TABS as readonly string[]).includes(normalized)
  ) {
    return normalized as CausalityNewsFeedTab;
  }
  throw new BadRequestException(
    `Invalid causality news feed tab "${tab ?? ''}". Allowed: ${CAUSALITY_NEWS_FEED_TABS.join(', ')}`
  );
}

@Injectable()
export class InsightsService {
  private readonly logger = new Logger(InsightsService.name);

  /**
   * `getRealTimePrices` used to `Promise.all` one DB lookup per symbol (`getStocksDetails` via
   * `resolveFmpListSymbolAndKey`), exhausting the small pg pool and causing "timeout exceeded when
   * trying to connect" and TLSSocket MaxListeners warnings. FMP is also more stable with bounded fan-out.
   */
  private static readonly INTRADAY_SYMBOL_CONCURRENCY = 4;
  private static readonly HISTORICAL_SYMBOL_CONCURRENCY = 4;

  private readonly redisCacheTtl: number;

  constructor(
    private readonly queryEngine: QueryEngine,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {
    const ttlStr = process.env.REDIS_CACHE_TTL_SECONDS;
    this.redisCacheTtl = ttlStr ? parseInt(ttlStr, 10) : 60;
  }

  private async mapInBatches<TInput, TOutput>(
    items: TInput[],
    batchSize: number,
    mapper: (item: TInput) => Promise<TOutput>
  ): Promise<TOutput[]> {
    const safeBatchSize = Math.max(1, batchSize);
    const out: TOutput[] = [];
    for (let i = 0; i < items.length; i += safeBatchSize) {
      const chunk = items.slice(i, i + safeBatchSize);
      const part = await Promise.all(chunk.map((item) => mapper(item)));
      out.push(...part);
    }
    return out;
  }

  private requireEnv(name: string): string {
    const v = process.env[name]?.trim();
    if (!v) {
      throw new InternalServerErrorException(
        `${name} must be set in the environment`
      );
    }
    return v;
  }

  /**
   * FMP listing symbols differ from catalog tickers for some regions (e.g. LSE ".L" vs ".GB",
   * ASX ".AX" vs ".AU"). Use the mapped symbol only for HTTP params to FMP — intraday/EOD
   * JSON returned to the client is keyed by the *requested* ticker (see `getRealTimePrices`,
   * `getHistoricalPriceEod`) so grids and overlays can look up by `canonical_ticker`.
   */
  private mapSymbolForFmpRequest(symbol: string): string {
    const s = symbol.trim();
    if (/\.GB$/i.test(s)) {
      return s.replace(/\.GB$/i, '.L');
    }
    // Canonical/catalog may use .AU; FMP list symbols for ASX use .AX
    if (/\.AU$/i.test(s)) {
      return s.replace(/\.AU$/i, '.AX');
    }
    return s;
  }

  private checkStockId(stockId: number) {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }
  }

  private checkInstrumentId(instrumentId: number) {
    if (!instrumentId) {
      throw new BadRequestException('Instrument ID is required');
    }
  }

  private checkBenchmarkId(benchmarkId: number) {
    if (!benchmarkId) {
      throw new BadRequestException('Benchmark ID is required');
    }
  }

  /**
   * WHERE clause for causality news feed: `mapping_status = valid`, always
   * `entity_type = stock` AND `relation_type = primary_stock`, plus tab-specific
   * `source_type` (see semantic_db.vw_stock_causality_news_feed spec).
   * Portfolio news (`getPortfolioNews` / `getUserPortfolioNews`) mirrors `tab=direct` for the same row shape.
   */
  private buildCausalityNewsFeedWhereClause(
    stockId: number,
    tab: CausalityNewsFeedTab,
    startDate?: string,
    endDate?: string
  ): SQL {
    const conditions: SQL[] = [sql`stock_id = ${stockId}`];

    conditions.push(
      sql`LOWER(TRIM(COALESCE(mapping_status, ''))) = 'valid'`
    );
    conditions.push(
      sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
    );
    conditions.push(
      sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
    );

    switch (tab) {
      case 'direct':
        /** Main “News” feed: direct stock rows, excluding regulatory filings (those use `announcements`). */
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) IS DISTINCT FROM 'exchange_announcement'`
        );
        conditions.push(
          sql`NOT (
            LOWER(TRIM(COALESCE(news_category, ''))) = 'issuer_ir_events'
            AND LOWER(TRIM(COALESCE(causality_type, ''))) = 'direct_company_event'
          )`
        );
        break;
      case 'google':
      case 'bing':
      case 'yahoo': {
        const source =
          tab === 'google'
            ? 'google_rss'
            : tab === 'bing'
              ? 'bing_rss'
              : 'yahoo_finance_rss';
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = ${source}`
        );
        break;
      }
      case 'ir':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) IN ('issuer_ir', 'issuer_newsroom')`
        );
        break;
      case 'exchange':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'exchange_announcement'`
        );
        break;
      case 'announcements':
        /** Chatroom / “Announcements”: HKEX-style filings only (`exchange` tab shares the same filter). */
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'exchange_announcement'`
        );
        break;
      case 'market_news':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'market_news'`
        );
        break;
      case 'events':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(news_category, ''))) IN ('issuer_ir_events')`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(causality_type, ''))) = 'direct_company_event'`
        );
        break;
    }

    if (startDate?.trim()) {
      conditions.push(
        sql`COALESCE(published_at, fetched_at) >= ${startDate.trim()}::timestamptz`
      );
    }
    if (endDate?.trim()) {
      conditions.push(
        sql`COALESCE(published_at, fetched_at) <= ${endDate.trim()}::timestamptz`
      );
    }

    return sql.join(conditions, sql` AND `);
  }

  async getStocksIndicators(stockId: number): Promise<StocksIndicators[]> {
    this.checkStockId(stockId);

    const indicatorsData = await this.queryEngine
      .executeSql<StocksIndicators>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_INDICATORS
      )} WHERE stock_id = ${stockId} ORDER BY indicator_name, recorded_at DESC`;

    return indicatorsData.rows;
  }

  async getInstrumentPrices(instrumentId: number): Promise<InstrumentPrices[]> {
    this.checkInstrumentId(instrumentId);

    const instrumentPricesData = await this.queryEngine
      .executeSql<InstrumentPrices>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_INSTRUMENT_PRICES
      )} WHERE instrument_id = ${instrumentId} ORDER BY price_date DESC`;

    return instrumentPricesData.rows;
  }

  async getForexRates(): Promise<ForexRates[]> {
    const forexRatesData = await this.queryEngine
      .executeSql<ForexRates>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_FOREX_RATES
      )} ORDER BY rate_date DESC, source_currency, target_currency`;

    return forexRatesData.rows;
  }

  async getBenchmarkHistory(benchmarkId: number): Promise<BenchmarkHistory[]> {
    this.checkBenchmarkId(benchmarkId);

    const benchmarkHistoryData = await this.queryEngine
      .executeSql<BenchmarkHistory>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_BENCHMARK_HISTORY
      )} WHERE benchmark_id = ${benchmarkId} ORDER BY valuation_date DESC`;

    return benchmarkHistoryData.rows;
  }

  async getInstrumentCorrelationMatrixLatest(
    ticker?: string
  ): Promise<InstrumentCorrelationMatrixLatest[]> {
    const t = (ticker || '').trim();
    const base = t.includes('.') ? t.split('.')[0] : t;
    const whereClause = t
      ? sql`WHERE (
          entity_a ILIKE ${t + '%'} OR
          entity_b ILIKE ${t + '%'} OR
          entity_a ILIKE ${base + '.%'} OR
          entity_b ILIKE ${base + '.%'}
        )`
      : sql``;

    const correlationMatrixData = await this.queryEngine
      .executeSql<InstrumentCorrelationMatrixLatest>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB]
          .VW_INSTRUMENT_CORRELATION_MATRIX_LATEST
      )} ${whereClause} ORDER BY entity_a, entity_b, calculated_at DESC`;

    return correlationMatrixData.rows;
  }

  async getStockVsBenchmarkVolatility(
    stockId: number
  ): Promise<StockVsBenchmarkVolatility[]> {
    this.checkStockId(stockId);

    const stockVsBenchmarkVolatilityData = await this.queryEngine
      .executeSql<StockVsBenchmarkVolatility>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_VS_BENCHMARK_VOLATILITY
      )} WHERE stock_id = ${stockId} ORDER BY period, benchmark_symbol`;

    return stockVsBenchmarkVolatilityData.rows;
  }

  async getStocksUpcomingEvents(
    stockId: number
  ): Promise<StocksUpcomingEvents[]> {
    this.checkStockId(stockId);

    const stocksUpcomingEventsData = await this.queryEngine
      .executeSql<StocksUpcomingEvents>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_UPCOMING_EVENTS
      )} WHERE stock_id = ${stockId} ORDER BY expected_event_time ASC, event_type`;

    return stocksUpcomingEventsData.rows;
  }

  async getStocksDriverAnalysis(
    stockId: number
  ): Promise<StocksDriverAnalysis[]> {
    this.checkStockId(stockId);

    const stocksDriverAnalysisData = await this.queryEngine
      .executeSql<StocksDriverAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DRIVER_ANALYSIS
      )} WHERE stock_id = ${stockId} ORDER BY impact_score DESC, analyzed_date DESC, driver_name`;

    return stocksDriverAnalysisData.rows;
  }

  async getStocksInsightsAiSummary(
    stockId: number
  ): Promise<StocksInsightsAiSummary | null> {
    this.checkStockId(stockId);

    const stocksInsightsAiSummaryData = await this.queryEngine
      .executeSql<StocksInsightsAiSummary>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_INSIGHTS_AI_SUMMARY
      )} WHERE stock_id = ${stockId} ORDER BY generated_at DESC LIMIT 1`;

    return stocksInsightsAiSummaryData.rows[0] || null;
  }

  async getStocksDetails(ticker: string): Promise<StocksDetails | null> {
    if (!ticker || ticker.trim() === '') {
      throw new BadRequestException('Ticker is required');
    }

    const trimmed = ticker.trim();
    const cacheKey = `STOCKS_DETAILS_${trimmed.toUpperCase()}`;

    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return applyYfinancePriceDataConfig(JSON.parse(cached) as StocksDetails);
      }
    } catch (_e) {
      // Ignore Redis errors, fallback to DB
    }

    // Resolve on ingest_db.stocks (indexed), then latest price row via LATERAL —
    // avoids scanning vw_stocks_details with an unordered LIMIT 1.
    const stocksDetailsData = await this.queryEngine.executeSql<StocksDetails>`
      SELECT sd.*
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
      ${buildLatestStocksDetailsLateralJoinSql('s.stock_id')}
      WHERE UPPER(TRIM(COALESCE(s.canonical_ticker, ''))) = UPPER(TRIM(${trimmed}))
         OR UPPER(TRIM(COALESCE(s.ticker, ''))) = UPPER(TRIM(${trimmed}))
      LIMIT 1
    `;

    const row = stocksDetailsData.rows[0];
    if (!row) {
      return null;
    }

    const configured = applyYfinancePriceDataConfig(row);

    try {
      await this.redis.set(cacheKey, JSON.stringify(configured), 'EX', 300);
    } catch (_e) {
      // Ignore Redis errors
    }

    return configured;
  }

  /** Fast stock_id lookup for price fallbacks (avoids vw_stocks_details). */
  private async resolveStockIdByTicker(ticker: string): Promise<number | null> {
    const trimmed = ticker.trim();
    if (!trimmed) return null;

    const result = await this.queryEngine.executeSql<{ stock_id: number }>`
      SELECT stock_id
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)}
      WHERE UPPER(TRIM(COALESCE(canonical_ticker, ''))) = UPPER(TRIM(${trimmed}))
         OR UPPER(TRIM(COALESCE(ticker, ''))) = UPPER(TRIM(${trimmed}))
      LIMIT 1
    `;
    const id = result.rows[0]?.stock_id;
    return typeof id === 'number' && Number.isFinite(id) ? id : null;
  }

  async getStocksEvents(stockId: number): Promise<StocksEvents[]> {
    this.checkStockId(stockId);

    const stocksEventsData = await this.queryEngine
      .executeSql<StocksEvents>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_EVENTS
      )} WHERE stock_id = ${stockId} ORDER BY event_time DESC, created_at DESC`;

    return stocksEventsData.rows;
  }

  /**
   * Paginated rows from `vw_stock_causality_news_feed`: dedupe by URL (fallback `news_item_id`),
   * tab-specific filters, then recency using `published_at` with `fetched_at` as fallback.
   */
  async getStockCausalityNewsFeed(
    stockId: number,
    limit = 500,
    offset = 0,
    tab?: string,
    startDate?: string,
    endDate?: string,
    includeTotal = true
  ): Promise<PaginatedResponse<StockCausalityNewsFeed>> {
    this.checkStockId(stockId);

    const feedTab = parseCausalityNewsFeedTab(tab);
    const numLimit = Math.min(Math.max(Number(limit) || 500, 1), 2000);
    const numOffset = Math.max(Number(offset) || 0, 0);

    const viewRef = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );
    const dedupKeySql = sql`COALESCE(NULLIF(BTRIM(canonical_url), ''), '::news_item_id::' || news_item_id::text)`;
    const effectiveDateSql = sql`COALESCE(published_at, fetched_at)`;
    const whereClause = this.buildCausalityNewsFeedWhereClause(
      stockId,
      feedTab,
      startDate,
      endDate
    );

    const rowsLimit = includeTotal ? numLimit : numLimit + 1;
    const rows = await this.queryEngine.executeSql<StockCausalityNewsFeed>`
        SELECT * FROM (
          SELECT DISTINCT ON (${dedupKeySql}) *
          FROM ${viewRef}
          WHERE ${whereClause}
          ORDER BY ${dedupKeySql}, ${effectiveDateSql} DESC NULLS LAST, fetched_at DESC NULLS LAST
        ) AS deduped
        ORDER BY
          ${effectiveDateSql} DESC NULLS LAST,
          fetched_at DESC NULLS LAST
        LIMIT ${rowsLimit} OFFSET ${numOffset}
      `;

    const dataRows = includeTotal ? rows.rows : rows.rows.slice(0, numLimit);
    let total = numOffset + dataRows.length;
    let hasNextPage = !includeTotal && rows.rows.length > numLimit;

    if (includeTotal) {
      const countResult = await this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*)::text AS count FROM (
          SELECT DISTINCT ON (${dedupKeySql}) 1
          FROM ${viewRef}
          WHERE ${whereClause}
          ORDER BY ${dedupKeySql}, ${effectiveDateSql} DESC NULLS LAST, fetched_at DESC NULLS LAST
        ) t
      `;
      total = parseInt(countResult.rows[0]?.count || '0', 10);
      hasNextPage = numOffset + numLimit < total;
    } else if (hasNextPage) {
      total += 1;
    }

    const page = Math.floor(numOffset / numLimit) + 1;

    return {
      data: dataRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getStockChartMetadata(
    ticker: string
  ): Promise<{
    stock_ticker: string;
    peer_ticker: string;
    benchmark_ticker: string;
    forex_pairs: string[];
    local_currency: string;
    target_currency: string;
  } | null> {
    if (!ticker || ticker.trim() === '') {
      throw new BadRequestException('Ticker is required');
    }

    // Dynamic resolution from suffix or database
    let benchmark = '^GSPC'; // S&P 500 default
    let localCurr = 'USD';
    let forex: string[] = []; // Initialize as empty, will be populated

    // Try to get actual currency from database if available
    const dbDetails = await this.getStocksDetails(ticker);
    // FMP listing symbol: e.g. HOC.L and STX.AX, not catalog canonical HOC.GB / STX.AU.
    const fmpStockTicker = this.mapSymbolForFmpRequest(
      dbDetails?.ticker?.trim() || ticker
    );
    // Use listing symbol for region heuristics so .AX in DB lines up with FMP (URL may be .AU).
    const symbolForRegionRules = (
      dbDetails?.ticker?.trim() || ticker
    ).toUpperCase();

    if (dbDetails?.local_currency) {
      localCurr = dbDetails.local_currency;
    }

    // Determine benchmark and forex based on suffix, prioritizing DB currency if not set by suffix
    if (symbolForRegionRules.endsWith('.HK')) {
      benchmark = '^HSI';
      if (!dbDetails?.local_currency) localCurr = 'HKD';
      forex = ['HKDUSD', 'USDHKD'];
    } else if (symbolForRegionRules.endsWith('.KS')) {
      benchmark = '^KS11';
      if (!dbDetails?.local_currency) localCurr = 'KRW';
      forex = ['KRWUSD', 'USDKRW'];
    } else if (
      symbolForRegionRules.endsWith('.T') ||
      symbolForRegionRules.endsWith('.JP')
    ) {
      benchmark = '^N225';
      if (!dbDetails?.local_currency) localCurr = 'JPY';
      forex = ['JPYUSD', 'USDJPY'];
    } else if (
      symbolForRegionRules.endsWith('.AX') ||
      symbolForRegionRules.endsWith('.AU')
    ) {
      benchmark = '^AXJO';
      if (!dbDetails?.local_currency) localCurr = 'AUD';
      forex = ['AUDUSD', 'USDAUD'];
    } else if (symbolForRegionRules.endsWith('.NS')) {
      benchmark = '^NSEI'; // Nifty 50
      if (!dbDetails?.local_currency) localCurr = 'INR';
      forex = ['INRUSD', 'USDINR'];
    } else if (symbolForRegionRules.endsWith('.BO')) {
      benchmark = '^BSESN'; // Sensex
      if (!dbDetails?.local_currency) localCurr = 'INR';
      forex = ['INRUSD', 'USDINR'];
    } else if (symbolForRegionRules.endsWith('.ST')) {
      benchmark = '^OMX'; // Stockholm
      if (!dbDetails?.local_currency) localCurr = 'SEK';
      forex = ['SEKUSD', 'USDSEK'];
    } else if (symbolForRegionRules.endsWith('.DE')) {
      benchmark = '^GDAXI'; // DAX
      if (!dbDetails?.local_currency) localCurr = 'EUR';
      forex = ['EURUSD', 'USDEUR'];
    } else if (
      symbolForRegionRules.endsWith('.GB') ||
      symbolForRegionRules.endsWith('.L')
    ) {
      benchmark = '^FTSE';
      if (!dbDetails?.local_currency) localCurr = 'GBP';
      forex = ['GBPUSD', 'USDGBP'];
    } else {
      // If no suffix match, and no DB currency, default to USD and EURUSD/USDEUR
      if (!dbDetails?.local_currency) {
        localCurr = 'USD';
      }
      // If forex was not set by suffix, set a default based on localCurr
      if (forex.length === 0) {
        forex = [`${localCurr}USD`, `USD${localCurr}`];
        // Handle special case for USD itself to avoid USDUSD
        if (localCurr === 'USD') {
          forex = ['EURUSD', 'USDEUR']; // A common default pair
        }
      }
    }

    let peer = '';
    const peerCacheKey = `PEER_RESOLVE_${fmpStockTicker}`;
    try {
      const cachedPeer = await this.redis.get(peerCacheKey);
      if (cachedPeer !== null) {
        peer = cachedPeer;
      } else {
        const apiKey = this.requireEnv('INTRADAY_1MIN_API');
        const peerRes = await axios.get(`https://financialmodelingprep.com/api/v4/stock_peers?symbol=${fmpStockTicker}&apikey=${apiKey}`);
        if (peerRes.data && peerRes.data.length > 0 && peerRes.data[0].peersList && peerRes.data[0].peersList.length > 0) {
          peer = peerRes.data[0].peersList[0] || '';
        }
        await this.redis.set(peerCacheKey, peer, 'EX', 86400).catch(() => undefined);
      }
    } catch (_e) {
      // If FMP peer fetch or Redis fails, fallback
    }

    // Standard fallback structure
    return {
      stock_ticker: fmpStockTicker,
      peer_ticker: peer,
      benchmark_ticker: benchmark,
      forex_pairs: forex,
      local_currency: localCurr,
      target_currency: 'USD'
    };
  }

  /**
   * Resolves the FMP/feed symbol for a user-facing ticker (e.g. catalog HOC.GB → HOC.L).
   * `getRealTimePrices` / `getHistoricalPriceEod` key their JSON by the *requested* symbol
   * so clients can look up with canonical/catalog tickers; insights may still request the
   * listing symbol (HOC.L) and receive the same key.
   */
  private async resolveFmpListSymbolAndKey(requested: string): Promise<{
    fmpSymbol: string;
  }> {
    const key = requested.trim().toUpperCase();
    const redisKey = `SYMBOL_RESOLVE_${key}`;

    try {
      const cached = await this.redis.get(redisKey);
      if (cached) {
        return { fmpSymbol: cached };
      }
    } catch (_e) {
      // Ignore Redis errors, fallback to DB
    }

    const details = await this.getStocksDetails(requested);
    let fmpSymbol: string;
    if (details?.ticker?.trim()) {
      fmpSymbol = this.mapSymbolForFmpRequest(details.ticker.trim());
    } else {
      fmpSymbol = this.mapSymbolForFmpRequest(requested);
    }

    try {
      // Cache for 5 minutes (300 seconds)
      await this.redis.set(redisKey, fmpSymbol, 'EX', 300);
    } catch (_e) {
      // Ignore Redis errors
    }

    return { fmpSymbol };
  }

  /**
   * One symbol: DB resolve (FMP listing) + FMP or internal intraday. Not run unbounded in parallel.
   */
  private async fetchIntradayOneMinForSymbol(
    symbol: string,
    baseUrl1Min: string,
    twoDaysAgo: Date,
    now: Date
  ): Promise<{ clientKey: string; data: unknown[] }> {
    const to = now.toISOString().split('T')[0];
    const from = twoDaysAgo.toISOString().split('T')[0];
    const cacheKey = `INTRADAY_${symbol}_${from}_${to}`;
    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return { clientKey: symbol, data: JSON.parse(cached) };
      }
    } catch (_e) {
      // Redis error, fallback to fetching
    }

    const apiKey = this.requireEnv('INTRADAY_1MIN_API');
    const url = baseUrl1Min;

    const { fmpSymbol } = await this.resolveFmpListSymbolAndKey(symbol);

    const params: Record<string, string> = {
      symbol: fmpSymbol,
      apikey: apiKey,
      from,
      to,
    };

    try {
      const response = await axios.get(url, { params });
      const cutoffTime = twoDaysAgo.getTime();
      const data = Array.isArray(response.data) ? response.data : [];
      const filteredData = data.filter((item: { date?: string }) => {
        if (!item.date) return false;
        const itemTime = new Date(item.date).getTime();
        return itemTime >= cutoffTime;
      });
      await this.redis.set(cacheKey, JSON.stringify(filteredData), 'EX', this.redisCacheTtl).catch(() => undefined);
      return { clientKey: symbol, data: filteredData };
    } catch {
      return { clientKey: symbol, data: [] };
    }
  }

  /**
   * Proxy to Financial Modeling Prep 1-minute intraday endpoint.
   * Supports comma-separated symbols for batching.
   * Response object keys are the same strings as in `symbolsParam` (any market); values are
   * FMP-shaped bars fetched using `mapSymbolForFmpRequest` / DB-resolved listing symbols.
   */
  async getRealTimePrices(symbolsParam: string) {
    if (!symbolsParam || symbolsParam.trim() === '') {
      throw new BadRequestException('symbols query param is required');
    }

    const baseUrl1Min =
      process.env.INTRADAY_1MIN_URL ||
      'https://financialmodelingprep.com/stable/historical-chart/1min';
    const symbols = symbolsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const results = await this.mapInBatches(
      symbols,
      InsightsService.INTRADAY_SYMBOL_CONCURRENCY,
      (symbol) =>
        this.fetchIntradayOneMinForSymbol(
          symbol,
          baseUrl1Min,
          twoDaysAgo,
          now
        )
    );
    const merged = results.reduce(
      (acc, curr) => ({ ...acc, [curr.clientKey]: curr.data }),
      {} as Record<string, unknown[]>
    );

    return merged;
  }



  /**
   * Proxy to FMP historical EOD (full) endpoint for one or more symbols.
   * Optionally filters by the last N days (days param).
   * Response keys match `symbolsParam`.
   */
  async getHistoricalPriceEod(symbolsParam: string, days?: number) {
    if (!symbolsParam || symbolsParam.trim() === '') {
      throw new BadRequestException('symbols query param is required');
    }

    const baseUrlHistorical =
      process.env.INTRADAY_HISTORICAL_URL ||
      'https://financialmodelingprep.com/stable/historical-price-eod/full';
    const allSymbols = symbolsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const bySymbol: Record<string, unknown> = {};

    const apiKey = this.requireEnv('INTRADAY_HISTORICAL_API');
    const cutoff =
      days && days > 0
        ? new Date(Date.now() - days * 24 * 60 * 60 * 1000)
        : null;

    const fetchOneHistorical = async (symbol: string) => {
      const url = baseUrlHistorical;
      const { fmpSymbol } = await this.resolveFmpListSymbolAndKey(symbol);

      const cacheKey = `HISTORICAL_${fmpSymbol}_${days || 'ALL'}`;
      try {
        const cached = await this.redis.get(cacheKey);
        if (cached) {
          return { clientKey: symbol, data: JSON.parse(cached) };
        }
      } catch (_e) {
        // Ignore redis errors
      }

      try {
        const response = await axios.get(url, {
          params: {
            symbol: fmpSymbol,
            apikey: apiKey,
          },
        });

        const data = Array.isArray(response.data) ? response.data : [];
        const filtered = cutoff
          ? data.filter((row: { date?: string }) => {
            const date = row?.date ? new Date(row.date) : null;
            return date && !Number.isNaN(date.getTime()) && date >= cutoff;
          })
          : data;

        if (filtered.length === 0) {
          throw new Error('Empty FMP data, triggering fallback');
        }

        try {
          await this.redis.set(cacheKey, JSON.stringify(filtered), 'EX', this.redisCacheTtl);
        } catch (_e) {
          // Ignore redis set errors
        }

        return {
          clientKey: symbol,
          data: filtered,
        };
      } catch (_error) {
        // Fallback: base-table price history (FMP-shaped rows for grid intraday math).
        try {
          const stockId = await this.resolveStockIdByTicker(symbol);
          if (stockId) {
            const cutoffIso = cutoff
              ? cutoff.toISOString().split('T')[0]
              : null;
            const priceData = await this.queryEngine.executeSql<{
              date: string;
              close: number | null;
            }>`
              SELECT
                spd.price_date::date::text AS date,
                spd.price::double precision AS close
              FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS_PRICE_DATA)} spd
              WHERE spd.stock_id = ${stockId}
                ${cutoffIso ? sql`AND spd.price_date >= ${cutoffIso}::date` : sql``}
              ORDER BY spd.price_date ASC
              LIMIT 64
            `;

            const fallbackData = priceData.rows.filter(
              (row) => row.date && row.close != null
            );

            if (fallbackData.length > 0) {
              try {
                await this.redis.set(
                  cacheKey,
                  JSON.stringify(fallbackData),
                  'EX',
                  this.redisCacheTtl
                );
              } catch {
                void 0;
              }

              return { clientKey: symbol, data: fallbackData };
            }
          }
        } catch (dbError) {
          this.logger.error(`Database fallback failed for ${symbol}:`, dbError);
        }

        return { clientKey: symbol, data: [] };
      }
    };

    const results = await this.mapInBatches(
      allSymbols,
      InsightsService.HISTORICAL_SYMBOL_CONCURRENCY,
      fetchOneHistorical
    );

    results.forEach((item) => {
      bySymbol[item.clientKey] = item.data;
    });

    return bySymbol;
  }

  async getStocksPriceVolatility(
    stockId: number,
    period?: string
  ): Promise<StocksPriceVolatility[]> {
    this.checkStockId(stockId);

    const whereClause = period
      ? sql`WHERE stock_id = ${stockId} AND period = ${period} `
      : sql`WHERE stock_id = ${stockId} `;

    const stocksPriceVolatilityData = await this.queryEngine
      .executeSql<StocksPriceVolatility>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].MV_STOCKS_PRICE_VOLATILITY
      )} ${whereClause} ORDER BY calc_date DESC, period`;
    return stocksPriceVolatilityData.rows;
  }

  async getInstrumentPriceVolatility(instrumentId: number, period?: string) {
    this.checkInstrumentId(instrumentId);

    const whereClause = period
      ? sql`WHERE instrument_id = ${instrumentId} AND period = ${period} `
      : sql`WHERE instrument_id = ${instrumentId} `;

    const result = await this.queryEngine.executeSql`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].MV_INSTRUMENT_PRICE_VOLATILITY
    )} ${whereClause} ORDER BY calc_date DESC, period`;

    return result.rows;
  }
  async getStocksAlerts(
    stockId: number,
    limit = 250,
    offset = 0
  ): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> {
    this.checkStockId(stockId);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<PortfolioStocksMarketAlerts>`
        SELECT * FROM (
          SELECT DISTINCT ON (alert_id) * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )} 
          WHERE stock_id = ${stockId} AND alert_type != 'NEWS' 
          ORDER BY alert_id, alert_date DESC
        ) as sub
        ORDER BY alert_date DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(DISTINCT alert_id) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )} 
        WHERE stock_id = ${stockId} AND alert_type != 'NEWS'
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;


    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getStocksNews(
    stockId: number,
    limit = 250,
    offset = 0
  ): Promise<PaginatedResponse<PortfolioStocksMarketNews>> {
    this.checkStockId(stockId);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<PortfolioStocksMarketNews>`
        SELECT * FROM (
          SELECT DISTINCT ON (news_id) * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
      )} 
          WHERE stock_id = ${stockId} 
          ORDER BY news_id, published_date DESC
        ) as sub
        ORDER BY published_date DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(DISTINCT news_id) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS
      )} 
        WHERE stock_id = ${stockId}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getStocksMarketAlerts(
    stockId: number,
    limit = 250,
    offset = 0,
    alertTypes?: string[],
    startDate?: string,
    endDate?: string,
    excludeAlertTypes?: string[]
  ): Promise<PaginatedResponse<StocksMarketAlerts>> {
    this.checkStockId(stockId);

    const conditions = [sql`stock_id = ${stockId}`];
    if (Array.isArray(alertTypes) && alertTypes.length > 0) {
      const normalizedTypes = alertTypes.map((type) => type.toUpperCase());
      const typeConditions = normalizedTypes.map(
        (type) => sql`UPPER(alert_type) = ${type}`
      );
      conditions.push(sql`(${sql.join(typeConditions, sql` OR `)})`);
    }
    if (Array.isArray(excludeAlertTypes) && excludeAlertTypes.length > 0) {
      const normalizedExcludes = excludeAlertTypes.map((type) =>
        type.toUpperCase()
      );
      const excludeConditions = normalizedExcludes.map(
        (type) => sql`UPPER(alert_type) <> ${type}`
      );
      conditions.push(sql`(${sql.join(excludeConditions, sql` AND `)})`);
    }
    if (startDate) {
      conditions.push(sql`alert_date >= ${startDate}::timestamp`);
    }
    if (endDate) {
      conditions.push(sql`alert_date <= ${endDate}::timestamp`);
    }
    const whereClause = sql.join(conditions, sql` AND `);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<StocksMarketAlerts>`
        SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS
      )}
        WHERE ${whereClause}
        ORDER BY alert_date DESC, created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS
      )}
        WHERE ${whereClause}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  /**
   * Proxy to FMP Technical Indicators (RSI) endpoint.
   */
  async getTechnicalIndicatorRSI(
    symbol: string,
    timeframe = '1min',
    period = 14
  ) {
    if (!symbol || symbol.trim() === '') {
      throw new BadRequestException('symbol query param is required');
    }

    const cacheKey = `RSI_${symbol}_${timeframe}_${period}`;
    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (_e) {
      // Redis error, fallback to fetching
    }

    const details = await this.getStocksDetails(symbol);
    const fmpSymbol = this.mapSymbolForFmpRequest(
      details?.ticker?.trim() || symbol
    );

    const apiKey = this.requireEnv('INTRADAY_1MIN_API');
    // Base URL for technical indicators
    const url = process.env.TECHNICAL_INDICATOR_RSI_URL || `https://financialmodelingprep.com/stable/technical-indicators/rsi`;

    try {
      const response = await axios.get(url, {
        params: {
          symbol: fmpSymbol,
          timeframe,
          periodLength: period,
          apikey: apiKey,
        },
      });

      await this.redis.set(cacheKey, JSON.stringify(response.data), 'EX', this.redisCacheTtl).catch(() => undefined);
      return response.data;
    } catch (_error) {
      return [];
    }
  }
  async getAfterMarketData(stockId: number) {
    this.checkStockId(stockId);

    const baseUrl =
      process.env.AFTER_MARKET_STOCK_PRICE_URL ||
      'https://chere-tartish-narratively.ngrok-free.dev';
    const url = `${baseUrl}/after-market/${stockId}`;

    try {
      const response = await axios.get(url);
      // Extract the data array from the nested response structure
      return response.data?.data || [];
    } catch {
      return [];
    }
  }
}
