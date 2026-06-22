import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { firstValueFrom } from 'rxjs';
import type {
  EarningsCalendarItem,
  EarningsCalendarQuery,
  EarningsCalendarResponse,
} from '@ef-workspace/shared-utility';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
  VIEW_NAMES,
} from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';

interface FmpEarningsCalendarItem {
  symbol?: string;
  date?: string;
  epsActual?: unknown;
  epsEstimated?: unknown;
  revenueActual?: unknown;
  revenueEstimated?: unknown;
  lastUpdated?: string | null;
}

interface FmpCompanyProfileItem {
  symbol?: string;
  companyName?: string | null;
  image?: string | null;
  defaultImage?: boolean | null;
  country?: string | null;
}

interface AppStockDetails extends Record<string, unknown> {
  stock_id: number;
  ticker: string;
  company_name: string;
  country_name: string | null;
  country_name_display: string | null;
  canonical_ticker: string | null;
}

@Injectable()
export class EarningsService {
  private readonly baseUrl: string;
  private readonly profileUrl: string;
  private readonly apiKey: string;
  /** Max symbols per batch request — stays well within URL length limits. */
  private readonly SYMBOLS_BATCH_SIZE = 100;
  private readonly profileRequestTimeoutMs = 8000;

  constructor(
    private readonly httpService: HttpService,
    private readonly queryEngine: QueryEngine,
    private readonly configService: ConfigService
  ) {
    this.baseUrl =
      this.configService.get<string>('EARNINGS_CALENDAR_URL') ||
      'https://financialmodelingprep.com/stable/earnings-calendar';
    this.profileUrl =
      this.configService.get<string>('EARNINGS_PROFILE_URL') ||
      'https://financialmodelingprep.com/stable/profile';
    this.apiKey =
      this.configService.get<string>('EARNINGS_CALENDAR_API_KEY') ||
      this.configService.get<string>('FMP_API_KEY') ||
      '';
  }

  async getEarningsCalendar(
    query: EarningsCalendarQuery = {},
    userId?: number,
    role?: string
  ): Promise<EarningsCalendarResponse> {
    this.validateQuery(query);

    try {
      const url = this.buildEarningsCalendarUrl(query);
      const { data } = await firstValueFrom(
        this.httpService.get<FmpEarningsCalendarItem[]>(url)
      );

      if (!Array.isArray(data)) {
        throw new InternalServerErrorException(
          'Unexpected earnings calendar response'
        );
      }

      const calendarItems =
        query.scope === 'all'
          ? await this.getAllStocksEarningsCalendarItems(data)
          : await this.getPortfolioScopedEarningsCalendarItems(
              data,
              userId,
              role
            );

      return calendarItems;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to fetch earnings calendar'
      );
    }
  }

  private buildEarningsCalendarUrl(query: EarningsCalendarQuery): string {
    const url = new URL(this.baseUrl);

    if (query.from) {
      url.searchParams.set('from', query.from);
    }

    if (query.to) {
      url.searchParams.set('to', query.to);
    }

    if (query.symbol) {
      url.searchParams.set('symbol', query.symbol.trim().toUpperCase());
    }

    if (!url.searchParams.has('apikey')) {
      if (!this.apiKey) {
        throw new InternalServerErrorException(
          'Earnings calendar API key is not configured'
        );
      }

      url.searchParams.set('apikey', this.apiKey);
    }

    return url.toString();
  }

  private validateQuery(query: EarningsCalendarQuery): void {
    this.validateDate(query.from, 'from');
    this.validateDate(query.to, 'to');

    if (query.from && query.to && query.from > query.to) {
      throw new BadRequestException(
        'from date must be before or equal to to date'
      );
    }
  }

  private validateDate(value: string | undefined, field: string): void {
    if (!value) {
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new BadRequestException(`${field} must use YYYY-MM-DD format`);
    }

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(`${value}T00:00:00.000Z`);
    if (
      Number.isNaN(date.getTime()) ||
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() + 1 !== month ||
      date.getUTCDate() !== day
    ) {
      throw new BadRequestException(`${field} must be a valid calendar date`);
    }
  }

  private mapEarningsCalendarItem(
    item: FmpEarningsCalendarItem,
    stockDetailsByTicker: Map<string, AppStockDetails>
  ): EarningsCalendarItem | null {
    const symbol = (item.symbol || '').trim().toUpperCase();
    const stockDetails = stockDetailsByTicker.get(symbol);

    if (!symbol || !stockDetails) {
      return null;
    }

    return {
      symbol,
      date: item.date || '',
      epsActual: this.toNullableNumber(item.epsActual),
      epsEstimated: this.toNullableNumber(item.epsEstimated),
      revenueActual: this.toNullableNumber(item.revenueActual),
      revenueEstimated: this.toNullableNumber(item.revenueEstimated),
      lastUpdated: item.lastUpdated || null,
      stock_id: stockDetails.stock_id,
      ticker: stockDetails.ticker,
      company_name: stockDetails.company_name,
      country_name: stockDetails.country_name,
      country_name_display: stockDetails.country_name_display,
      canonical_ticker: stockDetails.canonical_ticker,
      logo_url: null,
    };
  }

  private async getPortfolioScopedEarningsCalendarItems(
    data: FmpEarningsCalendarItem[],
    userId?: number,
    role?: string
  ): Promise<EarningsCalendarItem[]> {
    const stockDetailsByTicker = await this.getPortfolioStockDetailsByTicker(
      userId,
      role
    );

    const items = data
      .map((item) => this.mapEarningsCalendarItem(item, stockDetailsByTicker))
      .filter((item): item is EarningsCalendarItem => item !== null);

    const profilesBySymbol = await this.safeGetCompanyProfilesBySymbol(
      items.map((item) => item.symbol)
    );

    return items.map((item) => ({
      ...item,
      logo_url: this.getProfileImage(profilesBySymbol.get(item.symbol)),
    }));
  }

  private async getAllStocksEarningsCalendarItems(
    data: FmpEarningsCalendarItem[]
  ): Promise<EarningsCalendarItem[]> {
    const items = data
      .map((item) => this.mapRawEarningsCalendarItem(item))
      .filter((item): item is EarningsCalendarItem => item !== null);
    const profilesBySymbol = await this.safeGetCompanyProfilesBySymbol(
      items.map((item) => item.symbol)
    );

    return items.map((item) => {
      const profile = profilesBySymbol.get(item.symbol);
      const companyName = profile?.companyName?.trim() || item.company_name;
      const countryCode = profile?.country?.trim().toUpperCase() || null;

      return {
        ...item,
        company_name: companyName,
        country_name: countryCode,
        country_name_display: this.getCountryDisplayName(countryCode),
        logo_url: this.getProfileImage(profile),
      };
    });
  }

  private mapRawEarningsCalendarItem(
    item: FmpEarningsCalendarItem
  ): EarningsCalendarItem | null {
    const symbol = (item.symbol || '').trim().toUpperCase();
    const epsEstimated = this.toNullableNumber(item.epsEstimated);
    const revenueEstimated = this.toNullableNumber(item.revenueEstimated);

    if (!symbol || epsEstimated === null || revenueEstimated === null) {
      return null;
    }

    return {
      symbol,
      date: item.date || '',
      epsActual: this.toNullableNumber(item.epsActual),
      epsEstimated,
      revenueActual: this.toNullableNumber(item.revenueActual),
      revenueEstimated,
      lastUpdated: item.lastUpdated || null,
      stock_id: 0,
      ticker: symbol,
      company_name: symbol,
      country_name: null,
      country_name_display: null,
      canonical_ticker: symbol,
      logo_url: null,
    };
  }

  private async safeGetCompanyProfilesBySymbol(
    symbols: string[]
  ): Promise<Map<string, FmpCompanyProfileItem>> {
    try {
      return await this.getCompanyProfilesBySymbol(symbols);
    } catch {
      return new Map<string, FmpCompanyProfileItem>();
    }
  }

  /**
   * Fetch company profiles in parallel batches of SYMBOLS_BATCH_SIZE.
   * FMP /stable/profile supports comma-separated symbols so we send up to
   * 100 tickers per request. All batches run in parallel — 500 stocks
   * becomes ~5 concurrent calls instead of 42 sequential rounds.
   */
  private async getCompanyProfilesBySymbol(
    symbols: string[]
  ): Promise<Map<string, FmpCompanyProfileItem>> {
    const profilesBySymbol = new Map<string, FmpCompanyProfileItem>();
    const uniqueSymbols = Array.from(
      new Set(
        symbols
          .map((symbol) => symbol.trim().toUpperCase())
          .filter(Boolean)
      )
    );

    if (uniqueSymbols.length === 0) {
      return profilesBySymbol;
    }

    // Split into batches of SYMBOLS_BATCH_SIZE and run ALL batches in parallel.
    const batches: string[][] = [];
    for (let i = 0; i < uniqueSymbols.length; i += this.SYMBOLS_BATCH_SIZE) {
      batches.push(uniqueSymbols.slice(i, i + this.SYMBOLS_BATCH_SIZE));
    }

    const batchResults = await Promise.all(
      batches.map((batch) => this.getCompanyProfilesBatch(batch))
    );

    for (const profiles of batchResults) {
      for (const profile of profiles) {
        const sym = profile.symbol?.trim().toUpperCase();
        if (sym) {
          profilesBySymbol.set(sym, profile);
        }
      }
    }

    return profilesBySymbol;
  }

  /**
   * Fetch profiles for a batch of symbols in a single HTTP call.
   * Uses comma-separated `symbols` param supported by FMP stable API.
   */
  private async getCompanyProfilesBatch(
    symbols: string[]
  ): Promise<FmpCompanyProfileItem[]> {
    if (symbols.length === 0) return [];
    try {
      const url = new URL(this.profileUrl);
      url.searchParams.set('symbols', symbols.join(','));
      if (!url.searchParams.has('apikey')) {
        if (!this.apiKey) return [];
        url.searchParams.set('apikey', this.apiKey);
      }
      const { data } = await firstValueFrom(
        this.httpService.get<FmpCompanyProfileItem[]>(url.toString(), {
          timeout: this.profileRequestTimeoutMs,
        })
      );
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private getProfileImage(
    profile: FmpCompanyProfileItem | null | undefined
  ): string | null {
    if (!profile || profile.defaultImage === true) {
      return null;
    }

    return profile.image?.trim() || null;
  }

  private getCountryDisplayName(countryCode: string | null): string | null {
    if (!countryCode) {
      return null;
    }

    try {
      return (
        new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) ||
        countryCode
      );
    } catch {
      return countryCode;
    }
  }

  private async getCompanyProfile(
    symbol: string
  ): Promise<FmpCompanyProfileItem | null> {
    try {
      const url = this.buildCompanyProfileUrl(symbol);
      const { data } = await firstValueFrom(
        this.httpService.get<FmpCompanyProfileItem[]>(url, {
          timeout: this.profileRequestTimeoutMs,
        })
      );

      if (!Array.isArray(data)) {
        return null;
      }

      return (
        data.find(
          (item) =>
            item.symbol?.trim().toUpperCase() === symbol.trim().toUpperCase()
        ) ||
        data[0] ||
        null
      );
    } catch {
      return null;
    }
  }

  private buildCompanyProfileUrl(symbol: string): string {
    const url = new URL(this.profileUrl);

    url.searchParams.set('symbol', symbol.trim().toUpperCase());

    if (!url.searchParams.has('apikey')) {
      if (!this.apiKey) {
        throw new InternalServerErrorException(
          'Earnings calendar API key is not configured'
        );
      }

      url.searchParams.set('apikey', this.apiKey);
    }

    return url.toString();
  }

  private async getPortfolioStockDetailsByTicker(
    userId?: number,
    role?: string
  ): Promise<Map<string, AppStockDetails>> {
    const normalizedUserId =
      userId != null && Number.isFinite(Number(userId)) ? Number(userId) : null;
    const displayLabels =
      role === 'admin' || normalizedUserId === null
        ? null
        : await this.resolveAssignmentDisplayLabels(normalizedUserId);
    const assignmentFilter =
      displayLabels === null
        ? sql``
        : displayLabels.length === 0
        ? sql`AND FALSE`
        : sql`AND ${this.buildAssignedMarketDisplayClause(displayLabels, 's')}`;
    const portfolioFilter =
      normalizedUserId === null
        ? sql`p.portfolio_id = 4`
        : sql`(p.user_id = ${normalizedUserId} OR p.portfolio_id = 4)`;

    // Use base tables directly (ingest_db.portfolio + portfolio_stocks + stocks).
    // vw_portfolio_stocks_details joins price data and aggregates which makes it ~27s.
    // Base table query is ~5s for 136 stocks — no price join needed for ticker resolution.
    const result = await this.queryEngine.executeSql<AppStockDetails>`
      SELECT DISTINCT ON (s.ticker)
        ps.stock_id,
        s.ticker,
        s.company_name,
        s.country_name,
        s.country_name_display,
        s.canonical_ticker
      FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO)} p
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].PORTFOLIO_STOCKS)} ps
        ON ps.portfolio_id = p.portfolio_id
      JOIN ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].STOCKS)} s
        ON s.stock_id = ps.stock_id
      WHERE ${portfolioFilter}
        AND s.ticker IS NOT NULL
        AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
        ${assignmentFilter}
      ORDER BY s.ticker, ps.stock_id
    `;

    const stockDetailsByTicker = new Map<string, AppStockDetails>();

    result.rows.forEach((stock) => {
      this.addStockTickerMapping(stockDetailsByTicker, stock.ticker, stock);
      this.addStockTickerMapping(
        stockDetailsByTicker,
        stock.canonical_ticker,
        stock
      );
    });

    return stockDetailsByTicker;
  }

  private async resolveAssignmentDisplayLabels(
    userId: number
  ): Promise<string[] | null> {
    const allowedMarkets = await this.getAllowedMarkets(userId);

    if (allowedMarkets === null) {
      return null;
    }

    const catalogResult = await this.queryEngine.executeSql<{
      country_name: string;
      country_name_display: string;
    }>`
      SELECT DISTINCT v.country_name, v.country_name_display
      FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_DETAILS)} v
      WHERE v.country_name IS NOT NULL
        AND TRIM(COALESCE(v.country_name_display, '')) != ''
      ORDER BY v.country_name_display ASC
    `;

    const normalize = (value: string) => value.trim().toUpperCase();
    const displayLabels = new Set<string>();

    // Match only against country_name_display — market tokens are stored as display names.
    allowedMarkets.forEach((market) => {
      const normalizedMarket = normalize(market);
      const matchingMarket = catalogResult.rows.find(
        (row) => normalize(row.country_name_display || '') === normalizedMarket
      );

      if (matchingMarket?.country_name_display?.trim()) {
        displayLabels.add(matchingMarket.country_name_display.trim());
      }
    });

    return Array.from(displayLabels);
  }

  private async getAllowedMarkets(userId: number): Promise<string[] | null> {
    const result = await this.queryEngine.executeSql<{
      market_name: string | null;
    }>`
      SELECT market_name FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_USER_TO_MARKET_MAPPING
      )}
      WHERE user_id = ${userId}
    `;

    const markets = result.rows.flatMap((row) =>
      row.market_name
        ? row.market_name
            .split(',')
            .map((market) => market.trim())
            .filter(Boolean)
        : []
    );

    return markets.includes('Global') || markets.length === 0 ? null : markets;
  }

  private buildAssignedMarketDisplayClause(
    displayLabels: string[],
    tableAlias = 'v'
  ) {
    const clauses = displayLabels.map(
      (displayLabel) =>
        sql`upper(trim(COALESCE(${sql.raw(tableAlias)}.country_name_display, ''))) = upper(trim(${displayLabel}))`
    );

    return sql`(${sql.join(clauses, sql` OR `)})`;
  }

  private addStockTickerMapping(
    stockDetailsByTicker: Map<string, AppStockDetails>,
    ticker: string | null | undefined,
    stock: AppStockDetails
  ): void {
    const normalizedTicker = ticker?.trim().toUpperCase();

    if (normalizedTicker && !stockDetailsByTicker.has(normalizedTicker)) {
      stockDetailsByTicker.set(normalizedTicker, stock);
    }
  }

  private toNullableNumber(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === 'string') {
      const parsedValue = Number(value);
      return Number.isFinite(parsedValue) ? parsedValue : null;
    }

    return null;
  }
}
