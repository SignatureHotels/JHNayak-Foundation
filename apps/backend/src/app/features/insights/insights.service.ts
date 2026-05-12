import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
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
  StocksPriceDataHistory,
  PaginatedResponse,
  PortfolioStocksMarketAlerts,
  PortfolioStocksMarketNews,
  StocksMarketAlerts,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql, type SQL } from 'drizzle-orm';
import axios from 'axios';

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
  'sector',
  'country',
  'commodity',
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
  private readonly baseUrl: string;

  /**
   * `getRealTimePrices` used to `Promise.all` one DB lookup per symbol (`getStocksDetails` via
   * `resolveFmpListSymbolAndKey`), exhausting the small pg pool and causing "timeout exceeded when
   * trying to connect" and TLSSocket MaxListeners warnings. FMP is also more stable with bounded fan-out.
   */
  private static readonly INTRADAY_SYMBOL_CONCURRENCY = 4;
  private static readonly HISTORICAL_SYMBOL_CONCURRENCY = 4;
  private static readonly SYMBOL_RESOLVE_CACHE_TTL_MS = 5 * 60 * 1000;
  private readonly symbolResolveCache = new Map<
    string,
    { fmpSymbol: string; expiresAt: number }
  >();

  constructor(private readonly queryEngine: QueryEngine) {
    this.baseUrl = process.env.FMP_BASE_URL || '';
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

  /**
   * Static mapping for chart metadata. This keeps the mapping in one place while
   * the backend integration with a persistent store is pending. Keys are
   * upper-cased tickers to keep lookups case-insensitive.
   */
  private readonly chartMetadataByTicker: Record<
    string,
    {
      stock_ticker: string;
      peer_ticker: string;
      benchmark_ticker: string;
      forex_pairs: string[];
      local_currency: string;
      target_currency: string;
    }
  > = {
      '0853.HK': {
        stock_ticker: '0853.HK',
        peer_ticker: 'MDT',
        benchmark_ticker: '^HSI',
        forex_pairs: ['HKDUSD', 'USDHKD'],
        local_currency: 'HKD',
        target_currency: 'USD',
      },
      '6887.HK': {
        stock_ticker: '6887.HK',
        peer_ticker: '1093.HK',
        benchmark_ticker: '^HSI',
        forex_pairs: ['HKDUSD', 'USDHKD'],
        local_currency: 'HKD',
        target_currency: 'USD',
      },
      '9618.HK': {
        stock_ticker: '9618.HK',
        peer_ticker: '3690.HK',
        benchmark_ticker: '^HSI',
        forex_pairs: ['HKDUSD', 'USDHKD'],
        local_currency: 'HKD',
        target_currency: 'USD',
      },
      '008930.KS': {
        stock_ticker: '008930.KS',
        peer_ticker: '000100.KS',
        benchmark_ticker: '^KS11',
        forex_pairs: ['KRWUSD', 'USDKRW'],
        local_currency: 'KRW',
        target_currency: 'USD',
      },
      '068270.KS': {
        stock_ticker: '068270.KS',
        peer_ticker: '207940.KS',
        benchmark_ticker: '^KS11',
        forex_pairs: ['KRWUSD', 'USDKRW'],
        local_currency: 'KRW',
        target_currency: 'USD',
      },
      '032350.KS': {
        stock_ticker: '032350.KS',
        peer_ticker: '114090.KS',
        benchmark_ticker: '^KS11',
        forex_pairs: ['KRWUSD', 'USDKRW'],
        local_currency: 'KRW',
        target_currency: 'USD',
      },
      '5216.T': {
        stock_ticker: '5216.T',
        peer_ticker: '5214.T',
        benchmark_ticker: '^N225',
        forex_pairs: ['JPYUSD', 'USDJPY'],
        local_currency: 'JPY',
        target_currency: 'USD',
      },
      '5216.JP': {
        stock_ticker: '5216.T',
        peer_ticker: '5214.T',
        benchmark_ticker: '^N225',
        forex_pairs: ['JPYUSD', 'USDJPY'],
        local_currency: 'JPY',
        target_currency: 'USD',
      },
      '6098.T': {
        stock_ticker: '6098.T',
        peer_ticker: '2181.T',
        benchmark_ticker: '^N225',
        forex_pairs: ['JPYUSD', 'USDJPY'],
        local_currency: 'JPY',
        target_currency: 'USD',
      },
      '6098.JP': {
        stock_ticker: '6098.T',
        peer_ticker: '2181.T',
        benchmark_ticker: '^N225',
        forex_pairs: ['JPYUSD', 'USDJPY'],
        local_currency: 'JPY',
        target_currency: 'USD',
      },
      'CS.ST': {
        stock_ticker: 'CS.ST',
        peer_ticker: 'COIN',
        benchmark_ticker: '^SSMI',
        forex_pairs: ['SEKUSD', 'USDSEK'],
        local_currency: 'SEK',
        target_currency: 'USD',
      },
      'NB2.DE': {
        stock_ticker: 'NB2.DE',
        peer_ticker: 'EQIX',
        benchmark_ticker: '^GDAXI',
        forex_pairs: ['EURUSD', 'USDEUR'],
        local_currency: 'EUR',
        target_currency: 'USD',
      },
    };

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
   * WHERE clause for causality news feed: `mapping_status = valid` plus tab-specific
   * `entity_type` / `relation_type` / `source_type` (see semantic_db.vw_stock_causality_news_feed spec).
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

    switch (tab) {
      case 'direct':
        /** Main “News” feed: direct stock rows, excluding regulatory filings (those use `announcements`). */
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) IS DISTINCT FROM 'exchange_announcement'`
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
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = ${source}`
        );
        break;
      }
      case 'ir':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) IN ('issuer_ir', 'issuer_newsroom')`
        );
        break;
      case 'exchange':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'exchange_announcement'`
        );
        break;
      case 'announcements':
        /** Chatroom / “Announcements”: HKEX-style filings only (`exchange` tab shares the same filter). */
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'primary_stock'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'exchange_announcement'`
        );
        break;
      case 'market_news':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(source_type, ''))) = 'market_news'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'stock'`
        );
        break;
      case 'sector':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'sector'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'sector_context'`
        );
        break;
      case 'country':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'country'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'country_context'`
        );
        break;
      case 'commodity':
        conditions.push(
          sql`LOWER(TRIM(COALESCE(entity_type, ''))) = 'commodity'`
        );
        conditions.push(
          sql`LOWER(TRIM(COALESCE(relation_type, ''))) = 'commodity_context'`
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

    const stocksDetailsData = await this.queryEngine.executeSql<StocksDetails>`
      SELECT * 
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} 
      WHERE canonical_ticker = ${ticker} 
         OR ticker = ${ticker} 
         OR ticker LIKE ${'%' + ticker} 
      LIMIT 1
    `;

    return stocksDetailsData.rows[0] || null;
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
   * tab-specific filters, recommended source-type sort, then recency.
   */
  async getStockCausalityNewsFeed(
    stockId: number,
    limit = 500,
    offset = 0,
    tab?: string,
    startDate?: string,
    endDate?: string
  ): Promise<PaginatedResponse<StockCausalityNewsFeed>> {
    this.checkStockId(stockId);

    const feedTab = parseCausalityNewsFeedTab(tab);
    const numLimit = Math.min(Math.max(Number(limit) || 500, 1), 2000);
    const numOffset = Math.max(Number(offset) || 0, 0);

    const viewRef = sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED
    );
    const dedupKeySql = sql`COALESCE(NULLIF(BTRIM(canonical_url), ''), '::news_item_id::' || news_item_id::text)`;
    const whereClause = this.buildCausalityNewsFeedWhereClause(
      stockId,
      feedTab,
      startDate,
      endDate
    );

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<StockCausalityNewsFeed>`
        SELECT * FROM (
          SELECT DISTINCT ON (${dedupKeySql}) *
          FROM ${viewRef}
          WHERE ${whereClause}
          ORDER BY ${dedupKeySql}, COALESCE(published_at, fetched_at) DESC NULLS LAST, fetched_at DESC NULLS LAST
        ) AS deduped
        ORDER BY
          CASE
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) = 'exchange_announcement' THEN 1
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) IN ('issuer_ir', 'issuer_newsroom') THEN 2
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) = 'google_rss' THEN 3
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) = 'bing_rss' THEN 4
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) = 'yahoo_finance_rss' THEN 5
            WHEN LOWER(TRIM(COALESCE(source_type, ''))) = 'market_news' THEN 6
            ELSE 9
          END ASC,
          COALESCE(published_at, fetched_at) DESC NULLS LAST
        LIMIT ${numLimit} OFFSET ${numOffset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*)::text AS count FROM (
          SELECT DISTINCT ON (${dedupKeySql}) 1
          FROM ${viewRef}
          WHERE ${whereClause}
          ORDER BY ${dedupKeySql}, COALESCE(published_at, fetched_at) DESC NULLS LAST
        ) t
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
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
    const hardcoded = this.chartMetadataByTicker[ticker.toUpperCase()]; // Using existing class member for consistency
    if (hardcoded) {
      return {
        ...hardcoded,
        stock_ticker: this.mapSymbolForFmpRequest(hardcoded.stock_ticker),
        peer_ticker: hardcoded.peer_ticker
          ? this.mapSymbolForFmpRequest(hardcoded.peer_ticker)
          : hardcoded.peer_ticker,
      };
    }

    // Fallback for unknown tickers: derive from suffix or database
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

    // Standard fallback structure
    return {
      stock_ticker: fmpStockTicker,
      peer_ticker: '', // No peer by default for unknown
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
    const cached = this.symbolResolveCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return { fmpSymbol: cached.fmpSymbol };
    }

    const details = await this.getStocksDetails(requested);
    let fmpSymbol: string;
    if (details?.ticker?.trim()) {
      fmpSymbol = this.mapSymbolForFmpRequest(details.ticker.trim());
    } else {
      fmpSymbol = this.mapSymbolForFmpRequest(requested);
    }

    this.symbolResolveCache.set(key, {
      fmpSymbol,
      expiresAt: Date.now() + InsightsService.SYMBOL_RESOLVE_CACHE_TTL_MS,
    });
    return { fmpSymbol };
  }

  /**
   * One symbol: DB resolve (FMP listing) + FMP or internal intraday. Not run unbounded in parallel.
   */
  private async fetchIntradayOneMinForSymbol(
    symbol: string,
    baseUrl1Min: string,
    internalTicker: string,
    twoDaysAgo: Date,
    now: Date
  ): Promise<{ clientKey: string; data: unknown[] }> {
    if (symbol.toUpperCase() === internalTicker && this.baseUrl) {
      try {
        const intradayData = await this.getInternalIntradayData(symbol);
        return { clientKey: symbol, data: intradayData };
      } catch {
        return { clientKey: symbol, data: [] };
      }
    }

    const apiKey = this.requireEnv('INTRADAY_1MIN_API');
    const url = baseUrl1Min;
    const to = now.toISOString().split('T')[0];
    const from = twoDaysAgo.toISOString().split('T')[0];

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

    const INTERNAL_TICKER = '6887.HK';
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const results = await this.mapInBatches(
      symbols,
      InsightsService.INTRADAY_SYMBOL_CONCURRENCY,
      (symbol) =>
        this.fetchIntradayOneMinForSymbol(
          symbol,
          baseUrl1Min,
          INTERNAL_TICKER,
          twoDaysAgo,
          now
        )
    );
    const merged = results.reduce(
      (acc, curr) => ({ ...acc, [curr.clientKey]: curr.data }),
      {} as Record<string, unknown[]>
    );
    // Internal HK feed: duplicate under canonical 6887.HK so lookups match DB tickers
    if (merged[INTERNAL_TICKER] === undefined) {
      const internalKey = Object.keys(merged).find(
        (k) => k.toUpperCase() === INTERNAL_TICKER
      );
      if (internalKey !== undefined) {
        merged[INTERNAL_TICKER] = merged[internalKey];
      }
    }
    return merged;
  }

  /**
   * Helper to fetch intraday data from internal API and map to FMP format
   */
  private async getInternalIntradayData(symbol: string): Promise<any[]> {
    if (!this.baseUrl) return [];

    const response = await axios.get(`${this.baseUrl}/intraday/${symbol}`, {
      params: { interval: '1m', range_period: '1d' },
    });

    if (!response.data || !response.data.data_points) return [];

    return response.data.data_points.map((p: any) => ({
      date: p.date,
      open: p.open,
      low: p.low,
      high: p.high,
      close: p.close,
      volume: p.volume,
    }));
  }

  /**
   * Helper to fetch internal history from DB.
   * Maps DB fields to FMP-like structure.
   */
  private async getInternalStockHistory(
    stockId: number,
    days?: number
  ): Promise<any[]> {
    const cutoffDate =
      days && days > 0
        ? new Date(Date.now() - days * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0]
        : null;

    const conditions = [sql`stock_id = ${stockId}`];
    if (cutoffDate) {
      conditions.push(sql`price_date >= ${cutoffDate}::date`);
    }
    const whereClause = sql.join(conditions, sql` AND `);

    const result = await this.queryEngine.executeSql<StocksPriceDataHistory>`
      SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
    )} 
      WHERE ${whereClause} 
      ORDER BY price_date ASC
    `;

    // Map rows and calculate change from previous day
    return result.rows.map((row, index, array) => {
      // Use correct column mapping based on DB schema
      const date = row.price_date
        ? new Date(row.price_date).toISOString().split('T')[0]
        : '';

      // Use closing_price_local_curr as the primary price
      const price =
        typeof row.closing_price_local_curr === 'string'
          ? parseFloat(row.closing_price_local_curr)
          : row.closing_price_local_curr || 0;

      // Calculate change from previous day (array is sorted ASC by date)
      let change = 0;
      let changePercent = 0;

      if (index > 0) {
        const prevRow = array[index - 1];
        const prevPrice =
          typeof prevRow.closing_price_local_curr === 'string'
            ? parseFloat(prevRow.closing_price_local_curr)
            : prevRow.closing_price_local_curr || 0;

        if (prevPrice !== 0) {
          change = price - prevPrice;
          changePercent = (change / prevPrice) * 100;
        }
      }

      return {
        date,
        close: price,
        adjClose: price,
        open: price, // Fallback
        high: price,
        low: price,
        volume: row.volume || 0,
        unadjustedVolume: row.volume || 0,
        change: change,
        changePercent: changePercent,
        vwap: price,
        label: date,
        changeOverTime: 0,
      };
    });
  }

  /**
   * Proxy to FMP historical EOD (full) endpoint for one or more symbols.
   * Special handling for 6887.HK to fetch from internal DB.
   * Optionally filters by the last N days (days param).
   * Response keys match `symbolsParam` (any market) plus canonical `6887.HK` for internal data.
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

    // Identify specialized stocks
    const INTERNAL_TICKER = '6887.HK';
    const INTERNAL_STOCK_ID = 2; // Sunshine Lake Pharma Co., Ltd.

    // Match realtime path: case-insensitive so 6887.hk and 6887.HK both use internal history
    const internalSymbols = allSymbols.filter(
      (s) => s.toUpperCase() === INTERNAL_TICKER
    );
    const externalSymbols = allSymbols.filter(
      (s) => s.toUpperCase() !== INTERNAL_TICKER
    );

    const bySymbol: Record<string, unknown> = {};

    // 1. Fetch External
    if (externalSymbols.length > 0) {
      const apiKey = this.requireEnv('INTRADAY_HISTORICAL_API');
      const cutoff =
        days && days > 0
          ? new Date(Date.now() - days * 24 * 60 * 60 * 1000)
          : null;

      const fetchOneHistorical = async (symbol: string) => {
        const url = baseUrlHistorical;
        const { fmpSymbol } = await this.resolveFmpListSymbolAndKey(symbol);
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

          return {
            clientKey: symbol,
            data: filtered,
          };
        } catch (error) {
          return { clientKey: symbol, data: [] };
        }
      };

      const results = await this.mapInBatches(
        externalSymbols,
        InsightsService.HISTORICAL_SYMBOL_CONCURRENCY,
        fetchOneHistorical
      );
      results.forEach((item) => {
        bySymbol[item.clientKey] = item.data;
      });
    }

    // 2. Fetch Internal
    if (internalSymbols.length > 0) {
      try {
        const [internalData, latestIntraday] = await Promise.all([
          this.getInternalStockHistory(INTERNAL_STOCK_ID, days),
          this.getInternalIntradayData(INTERNAL_TICKER).catch(() => []),
        ]);

        // Append the latest intraday point as "today" if it exists
        const mappedData = [...internalData];
        if (latestIntraday.length > 0) {
          const latest = latestIntraday[latestIntraday.length - 1];
          // Check if latest date is already in internalData to avoid duplication
          const lastHistoryDate =
            mappedData.length > 0
              ? mappedData[mappedData.length - 1].date
              : null;
          const todayDate = latest.date.split(' ')[0]; // E.g., "2025-12-30"

          if (todayDate !== lastHistoryDate) {
            // Calculate change relative to previous close
            let change = 0;
            let changePercent = 0;
            if (mappedData.length > 0) {
              const previousClose = mappedData[mappedData.length - 1].close;
              if (previousClose !== 0) {
                change = latest.close - previousClose;
                changePercent = (change / previousClose) * 100;
              }
            }

            mappedData.push({
              date: todayDate,
              close: latest.close,
              adjClose: latest.close,
              open: latest.open,
              high: latest.high,
              low: latest.low,
              volume: latest.volume,
              unadjustedVolume: latest.volume,
              change: change,
              changePercent: changePercent,
              label: todayDate,
            });
          }
        }

        internalSymbols.forEach((sym) => {
          bySymbol[sym] = mappedData;
        });
        // Canonical key so clients using 6887.HK always find data (request may differ by case)
        if (internalSymbols.length > 0) {
          bySymbol[INTERNAL_TICKER] = mappedData;
        }
      } catch (error) {
        internalSymbols.forEach((sym) => {
          bySymbol[sym] = [];
        });
        if (internalSymbols.length > 0) {
          bySymbol[INTERNAL_TICKER] = [];
        }
      }
    }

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

    const details = await this.getStocksDetails(symbol);
    const fmpSymbol = this.mapSymbolForFmpRequest(
      details?.ticker?.trim() || symbol
    );

    const apiKey = this.requireEnv('INTRADAY_1MIN_API');
    // Base URL for technical indicators
    const url = `https://financialmodelingprep.com/stable/technical-indicators/rsi`;

    try {
      const response = await axios.get(url, {
        params: {
          symbol: fmpSymbol,
          timeframe,
          periodLength: period,
          apikey: apiKey,
        },
      });

      return response.data;
    } catch (error) {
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
    } catch (error) {
      console.error(
        `Error fetching after-market data for stock ${stockId}:`,
        error
      );
      return [];
    }
  }
}
