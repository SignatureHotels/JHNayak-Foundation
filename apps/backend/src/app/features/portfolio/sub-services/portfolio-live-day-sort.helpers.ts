import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { InsightsService } from '../../insights/insights.service';

type PriceBar = {
  date?: string;
  close?: number | string | null;
};

type LiveDaySortResult = {
  rows: PortfolioStocksDetails[];
  total: number;
  hasNextPage: boolean;
};

const PRICE_DECIMALS = 6;

const toNumber = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const getDateKey = (value: string | undefined) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const directDate = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (directDate?.[1]) return directDate[1];
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().split('T')[0];
};

const sortBarsDesc = (bars: PriceBar[] | undefined) =>
  [...(bars || [])].sort(
    (a, b) =>
      new Date(b.date || '').getTime() - new Date(a.date || '').getTime()
  );

const resolvePreviousClose = (
  sortedEodDesc: PriceBar[],
  currentPriceDate: string | undefined
) => {
  if (!currentPriceDate) return toNumber(sortedEodDesc[1]?.close);
  const previous = sortedEodDesc.find((bar) => {
    const dateKey = getDateKey(bar.date);
    return !!dateKey && dateKey < currentPriceDate;
  });
  return toNumber(previous?.close ?? sortedEodDesc[1]?.close);
};

const buildSessionChange = (
  currentPrice: number | undefined,
  previousClose: number | undefined
) => {
  if (
    currentPrice === undefined ||
    previousClose === undefined ||
    previousClose === 0
  ) {
    return null;
  }

  const priceChange = Number(
    (currentPrice - previousClose).toFixed(PRICE_DECIMALS)
  );
  const percentChange = Number(
    ((priceChange / previousClose) * 100).toFixed(PRICE_DECIMALS)
  );

  return {
    currentPrice,
    priceChange,
    percentChange,
  };
};

const resolveSessionChange = (
  intradayRows: PriceBar[] | undefined,
  eodRows: PriceBar[] | undefined
) => {
  const sortedEod = sortBarsDesc(eodRows);
  if (sortedEod.length === 0) return null;

  const sortedIntraday = sortBarsDesc(intradayRows);
  const latestEodDate = getDateKey(sortedEod[0]?.date);
  const latestIntradayDate = getDateKey(sortedIntraday[0]?.date);

  const eodChange = buildSessionChange(
    toNumber(sortedEod[0]?.close),
    resolvePreviousClose(sortedEod, latestEodDate)
  );

  const shouldUseEod =
    eodChange &&
    (!latestIntradayDate ||
      (latestEodDate !== undefined && latestEodDate >= latestIntradayDate));

  if (shouldUseEod) return eodChange;

  const intradayChange = buildSessionChange(
    toNumber(sortedIntraday[0]?.close),
    resolvePreviousClose(sortedEod, latestIntradayDate)
  );

  return intradayChange || eodChange;
};

const fallbackDayChange = (row: PortfolioStocksDetails) =>
  toNumber(row.yfinance_close_price_change_pct) ??
  toNumber(row.day_price_change_pct);

const rowUpdatedMs = (row: PortfolioStocksDetails) => {
  const t = new Date(String(row.last_updated || '')).getTime();
  return Number.isNaN(t) ? 0 : t;
};

export const isLiveDaySortRequested = (sortBy?: string) =>
  sortBy === 'day_price_change_pct';

export async function sortPortfolioRowsByLiveDayChange(
  rows: PortfolioStocksDetails[],
  insightsService: InsightsService,
  options: {
    limit: number;
    offset: number;
    sortOrder?: string;
  }
): Promise<LiveDaySortResult> {
  const requestedLimit = Math.max(1, Number(options.limit) || 1);
  const offset = Math.max(0, Number(options.offset) || 0);
  const direction =
    (options.sortOrder || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

  const symbols = Array.from(
    new Set(
      rows
        .map((row) => (row.ticker || '').trim())
        .filter((ticker) => ticker.length > 0)
    )
  );

  let realtimeBySymbol: Record<string, PriceBar[]> = {};
  let eodBySymbol: Record<string, PriceBar[]> = {};

  if (symbols.length > 0) {
    const symbolList = symbols.join(',');
    const [realtime, eod] = await Promise.allSettled([
      insightsService.getRealTimePrices(symbolList),
      insightsService.getHistoricalPriceEod(symbolList, 7),
    ]);

    if (realtime.status === 'fulfilled') {
      realtimeBySymbol = realtime.value as Record<string, PriceBar[]>;
    }
    if (eod.status === 'fulfilled') {
      eodBySymbol = eod.value as Record<string, PriceBar[]>;
    }
  }

  const enrichedRows = rows.map((row) => {
    const symbol = (row.ticker || '').trim();
    const sessionChange = resolveSessionChange(
      realtimeBySymbol[symbol],
      eodBySymbol[symbol]
    );

    if (!sessionChange) return row;

    return {
      ...row,
      day_price_change_local_curr: sessionChange.priceChange,
      day_price_change_pct: sessionChange.percentChange,
      last_price_local_curr: sessionChange.currentPrice,
    };
  });

  const multiplier = direction === 'asc' ? 1 : -1;
  const sortedRows = [...enrichedRows].sort((a, b) => {
    const av = fallbackDayChange(a);
    const bv = fallbackDayChange(b);

    if (av !== undefined && bv !== undefined && av !== bv) {
      return (av - bv) * multiplier;
    }
    if (av !== undefined && bv === undefined) return -1;
    if (av === undefined && bv !== undefined) return 1;

    const updatedDiff = rowUpdatedMs(b) - rowUpdatedMs(a);
    if (updatedDiff !== 0) return updatedDiff;

    return Number(b.stock_id || 0) - Number(a.stock_id || 0);
  });

  const pageRows = sortedRows.slice(offset, offset + requestedLimit);

  return {
    rows: pageRows,
    total: sortedRows.length,
    hasNextPage: offset + requestedLimit < sortedRows.length,
  };
}
