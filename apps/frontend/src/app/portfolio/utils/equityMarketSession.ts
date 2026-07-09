/**
 * Market session helpers — exchange-local hours for polling, live prices, and charts.
 */

import {
  EXCHANGE_SESSIONS,
  ExchangeSessionDef,
  StockSessionInput,
  resolveExchangeSession,
  resolveExchangeId,
} from './exchangeSession.config';
import type { FmpExchangeMarketHoursRow } from './fmpMarketHours';
import {
  isAnyFmpMarketOpen,
  lookupFmpMarketHours,
  parseFmpHourString,
  resolveExchangeSessionFromFmp,
} from './fmpMarketHours';

export type { ExchangeSessionDef, StockSessionInput } from './exchangeSession.config';
export {
  resolveExchangeSession,
  resolveExchangeId,
  resolveExchangeIdFromTicker,
  resolveFmpListingTicker,
  buildStockSessionInput,
} from './exchangeSession.config';
export { exchangeExistsInFmp } from './fmpMarketHours';

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const pad = (value: number) => String(value).padStart(2, '0');

function zonedWeekdayAndMinutes(
  date: Date,
  timeZone: string
): { weekday0: number; minutesFromMidnight: number } | null {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = dtf.formatToParts(date);
    const wd = parts.find((p) => p.type === 'weekday')?.value;
    const hour = parseInt(
      parts.find((p) => p.type === 'hour')?.value || '0',
      10
    );
    const minute = parseInt(
      parts.find((p) => p.type === 'minute')?.value || '0',
      10
    );
    const weekday0 = wd !== undefined ? WEEKDAY_MAP[wd] ?? 0 : 0;
    return { weekday0, minutesFromMidnight: hour * 60 + minute };
  } catch {
    return null;
  }
}

function isWeekday(weekday0: number, session: ExchangeSessionDef): boolean {
  const allowed = session.weekdays ?? [1, 2, 3, 4, 5];
  return allowed.includes(weekday0);
}

export function isSessionOpen(
  session: ExchangeSessionDef | undefined,
  at: Date = new Date()
): boolean {
  if (!session) return false;

  const z = zonedWeekdayAndMinutes(at, session.timeZone);
  if (!z || !isWeekday(z.weekday0, session)) return false;

  const openM = session.open[0] * 60 + session.open[1];
  const closeM = session.close[0] * 60 + session.close[1];
  return z.minutesFromMidnight >= openM && z.minutesFromMidnight <= closeM;
}

const toMinutes = (hm: [number, number]): number => hm[0] * 60 + hm[1];

/**
 * Compute open state directly from an FMP row, honoring the second (afternoon)
 * session for lunch-break markets.
 *
 * FMP's `isMarketOpen` boolean only reflects the *morning* window for markets
 * like Tokyo/JPX (09:00–11:30 + 12:30–15:30), so it reads false during lunch
 * and all afternoon. We span from the first open to the last close (spanning the
 * lunch break) so intraday data keeps showing through the whole trading day, and
 * apply a Mon–Fri weekday guard so weekends stay closed.
 *
 * Returns `null` when the row lacks a second session or has unparseable hours —
 * callers should then trust `isMarketOpen` (single-session / holiday cases).
 */
function isWithinFmpDaySession(
  fmpRow: FmpExchangeMarketHoursRow,
  at: Date
): boolean | null {
  const secondClose = parseFmpHourString(fmpRow.closingAdditional);
  if (!secondClose) return null;

  const firstOpen = parseFmpHourString(fmpRow.openingHour);
  if (!firstOpen) return null;

  const z = zonedWeekdayAndMinutes(at, fmpRow.timezone);
  if (!z) return null;
  if (![1, 2, 3, 4, 5].includes(z.weekday0)) return false;

  return (
    z.minutesFromMidnight >= toMinutes(firstOpen) &&
    z.minutesFromMidnight <= toMinutes(secondClose)
  );
}

/** FMP dynamic hours when loaded; otherwise static registry. */
export function resolveActiveExchangeSession(
  input: StockSessionInput
): ExchangeSessionDef | undefined {
  return resolveExchangeSessionFromFmp(input) ?? resolveExchangeSession(input);
}

export function isStockMarketOpen(
  input: StockSessionInput,
  at: Date = new Date()
): boolean {
  const exchangeId = resolveExchangeId(input);
  if (!exchangeId) return false;

  const fmpRow = lookupFmpMarketHours(exchangeId);
  if (fmpRow) {
    if (fmpRow.isMarketOpen) return true;
    // Lunch-break markets (Tokyo, Shanghai, Singapore, …) report only the
    // morning session in `isMarketOpen`; derive open state from both sessions.
    const withinDaySession = isWithinFmpDaySession(fmpRow, at);
    if (withinDaySession !== null) return withinDaySession;
    return false;
  }
  return isSessionOpen(resolveExchangeSession(input), at);
}

export function getTradingDateKey(
  session: ExchangeSessionDef | undefined,
  at: Date = new Date()
): string | undefined {
  if (!session) return undefined;

  try {
    const dtf = new Intl.DateTimeFormat('en-CA', {
      timeZone: session.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return dtf.format(at);
  } catch {
    return undefined;
  }
}

export function getSessionCloseTime(
  session: ExchangeSessionDef | undefined
): [number, number] {
  return session?.close ?? [16, 0];
}

export function shouldPollIntradayForStock(
  input: StockSessionInput,
  at: Date = new Date()
): boolean {
  return isStockMarketOpen(input, at);
}

function anyConfiguredSessionOpen(at: Date): boolean {
  if (isAnyFmpMarketOpen()) {
    return true;
  }
  return Object.values(EXCHANGE_SESSIONS).some((session) =>
    isSessionOpen(session, at)
  );
}

/**
 * Portfolio grid: when a country tab is selected, use that market's default exchange.
 * Global / portfolio modes may poll when any configured exchange is open.
 */
export function shouldPollIntradayForPortfolioGrid(
  selectedCountry: string | undefined,
  viewMode: 'market' | 'portfolio',
  at: Date = new Date()
): boolean {
  const c = (selectedCountry || '').trim();

  if (viewMode === 'portfolio') {
    return anyConfiguredSessionOpen(at);
  }

  if (!c || c.toLowerCase() === 'global') {
    return anyConfiguredSessionOpen(at);
  }

  return shouldPollIntradayForStock(
    { countryNameDisplay: c, countryName: c },
    at
  );
}

/** Poll interval (ms) when a relevant cash session is open. Match 1-min bar cadence. */
export const INTRADAY_LIVE_REFETCH_MS = 60_000;
export const INTRADAY_GRID_REFETCH_MS = 60_000;

/** FMP 1-min / EOD — always fetch fresh; do not serve React Query cache. */
export const PRICE_DATA_STALE_TIME_MS = 0;
export const PRICE_DATA_GC_TIME_MS = 0;

/** Stock Analysis views: resolve session from stock metadata. */
export function shouldPollIntradayForInsights(
  input: StockSessionInput | string | null | undefined,
  at: Date = new Date()
): boolean {
  if (typeof input === 'string' || input == null) {
    return shouldPollIntradayForStock(
      { countryNameDisplay: input?.trim() || 'Global' },
      at
    );
  }
  return shouldPollIntradayForStock(input, at);
}

export function getSessionCloseForStock(
  input: StockSessionInput
): [number, number] {
  return getSessionCloseTime(resolveActiveExchangeSession(input));
}

export function getSessionOpenForStock(
  input: StockSessionInput
): [number, number] {
  return resolveActiveExchangeSession(input)?.open ?? [9, 30];
}

export function buildSessionCloseDate(
  dateKey: string,
  session: ExchangeSessionDef | undefined
): Date {
  const [closeHour, closeMinute] = getSessionCloseTime(session);
  return new Date(`${dateKey} ${pad(closeHour)}:${pad(closeMinute)}:00`);
}

export function buildSessionOpenDate(
  dateKey: string,
  sessionOpen: [number, number]
): Date {
  const marketOpen = new Date(`${dateKey}T00:00:00`);
  marketOpen.setHours(sessionOpen[0], sessionOpen[1], 0, 0);
  return marketOpen;
}

/** Legacy shape used by technical-indicator charts. */
export type SessionDef = {
  timeZone: string;
  open: [number, number];
  close: [number, number];
};

export function getMarketSessionForInsights(
  countryNameDisplay: string | undefined | null,
  symbol?: string | null
): SessionDef | null {
  const session = resolveActiveExchangeSession({
    ticker: symbol,
    countryNameDisplay,
    countryName: countryNameDisplay,
  });
  if (!session) return null;
  return {
    timeZone: session.timeZone,
    open: session.open,
    close: session.close,
  };
}

/** Technical-indicator views: shorter stale window while polling intraday. */
export const INTRADAY_LIVE_STALE_TIME_MS = 12_000;
export const INTRADAY_GRID_STALE_TIME_MS = 20_000;
