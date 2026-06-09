/**
 * Rough regular-session windows (local exchange time, Mon–Fri) used only to
 * decide whether the portfolio grid should poll FMP 1‑minute data.
 * Outside these windows we rely on EOD history only for the Day % column.
 */

export type SessionDef = {
  timeZone: string;
  open: [number, number];
  close: [number, number];
};

const HK_SESSION: SessionDef = {
  timeZone: 'Asia/Hong_Kong',
  open: [9, 30],
  close: [16, 0],
};
const AU_SESSION: SessionDef = {
  timeZone: 'Australia/Sydney',
  open: [10, 0],
  close: [16, 0],
};
const JP_SESSION: SessionDef = {
  timeZone: 'Asia/Tokyo',
  open: [9, 0],
  close: [15, 0],
};
const KR_SESSION: SessionDef = {
  timeZone: 'Asia/Seoul',
  open: [9, 0],
  close: [15, 30],
};
const UK_SESSION: SessionDef = {
  timeZone: 'Europe/London',
  open: [8, 0],
  close: [16, 30],
};
const US_SESSION: SessionDef = {
  timeZone: 'America/New_York',
  // Keep US market polling on during extended hours.
  open: [4, 0],
  close: [20, 0],
};
const EU_SESSION: SessionDef = {
  timeZone: 'Europe/Berlin',
  open: [9, 0],
  close: [17, 30],
};

const MAJOR_SESSIONS: SessionDef[] = [
  // US extended trading hours (pre + regular + after-hours)
  US_SESSION,
  UK_SESSION,
  EU_SESSION,
  HK_SESSION,
  JP_SESSION,
  KR_SESSION,
  AU_SESSION,
];

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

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

function isWeekday(weekday0: number): boolean {
  return weekday0 >= 1 && weekday0 <= 5;
}

function isWithinSession(date: Date, def: SessionDef): boolean {
  const z = zonedWeekdayAndMinutes(date, def.timeZone);
  if (!z || !isWeekday(z.weekday0)) return false;
  const openM = def.open[0] * 60 + def.open[1];
  const closeM = def.close[0] * 60 + def.close[1];
  const cur = z.minutesFromMidnight;
  return cur >= openM && cur <= closeM;
}

function anyMajorSessionOpen(date: Date): boolean {
  return MAJOR_SESSIONS.some((s) => isWithinSession(date, s));
}

export function getMarketSessionForInsights(
  countryNameDisplay: string | undefined | null,
  symbol?: string | null
): SessionDef | null {
  const c = (countryNameDisplay || '').trim().toLowerCase();
  const normalizedSymbol = (symbol || '').trim().toUpperCase();

  if (
    c.includes('hong kong') ||
    c === 'hk' ||
    normalizedSymbol.endsWith('.HK')
  ) {
    return HK_SESSION;
  }
  if (c.includes('australia') || normalizedSymbol.endsWith('.AX')) {
    return AU_SESSION;
  }
  if (c.includes('japan') || normalizedSymbol.endsWith('.T')) {
    return JP_SESSION;
  }
  if (
    c.includes('korea') ||
    c.includes('south korea') ||
    normalizedSymbol.endsWith('.KS') ||
    normalizedSymbol.endsWith('.KQ')
  ) {
    return KR_SESSION;
  }
  if (
    c.includes('united kingdom') ||
    c.includes('uk') ||
    c.includes('britain') ||
    c.includes('ireland') ||
    normalizedSymbol.endsWith('.L')
  ) {
    return UK_SESSION;
  }
  if (
    c.includes('united states') ||
    c.includes('usa') ||
    c.includes('canada')
  ) {
    return US_SESSION;
  }
  if (
    c.includes('germany') ||
    c.includes('france') ||
    c.includes('euro') ||
    c.includes('europe')
  ) {
    return EU_SESSION;
  }

  return null;
}

/**
 * When true, the portfolio stocks grid may poll `/insights/realtime-price`.
 * When false, use EOD-only day change (no 1‑minute polling).
 */
export function shouldPollIntradayForPortfolioGrid(
  selectedCountry: string | undefined,
  viewMode: 'market' | 'portfolio'
): boolean {
  const now = new Date();
  const c = (selectedCountry || '').trim().toLowerCase();

  if (viewMode === 'portfolio') {
    return anyMajorSessionOpen(now);
  }

  if (!c || c.includes('global')) {
    return anyMajorSessionOpen(now);
  }

  const session = getMarketSessionForInsights(c);

  if (session) {
    return isWithinSession(now, session);
  }

  return anyMajorSessionOpen(now);
}

/** Poll interval (ms) when a relevant cash session is open — aligns with 1m FMP bars without hammering the API. */
export const INTRADAY_LIVE_REFETCH_MS = 30_000;
/** Keep cache short while polling so the Day % column updates visibly between intervals. */
export const INTRADAY_LIVE_STALE_TIME_MS = 12_000;
/** Slightly looser for large viewport batches (many parallel FMP calls per tick). */
export const INTRADAY_GRID_REFETCH_MS = 60_000;
export const INTRADAY_GRID_STALE_TIME_MS = 20_000;

/**
 * Stock Analysis header / single-symbol views: use market-tab session rules for the
 * stock’s display country, or any major session when unknown (e.g. still loading).
 */
export function shouldPollIntradayForInsights(
  countryNameDisplay: string | undefined | null
): boolean {
  return shouldPollIntradayForPortfolioGrid(
    countryNameDisplay?.trim() || 'Global',
    'market'
  );
}
