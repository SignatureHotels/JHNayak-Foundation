import { resolveChinaExchangeIdFromCatalogTicker } from '@ef-workspace/shared-utility';

/**
 * Exchange session registry — single source of truth for market hours.
 * Resolve by DB `exchange` code first, then ticker suffix, then country fallback.
 */

export type ExchangeSessionDef = {
  id: string;
  timeZone: string;
  /** Regular cash session open [hour, minute] in exchange local time. */
  open: [number, number];
  /** Regular cash session close [hour, minute] in exchange local time. */
  close: [number, number];
  weekdays?: number[];
};

const WEEKDAYS_MON_FRI = [1, 2, 3, 4, 5] as const;

/** Canonical session definitions keyed by normalized exchange id. */
export const EXCHANGE_SESSIONS: Record<string, ExchangeSessionDef> = {
  TSX: {
    id: 'TSX',
    timeZone: 'America/Toronto',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  TSXV: {
    id: 'TSXV',
    timeZone: 'America/Toronto',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  ASX: {
    id: 'ASX',
    timeZone: 'Australia/Sydney',
    open: [10, 0],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  HKSE: {
    id: 'HKSE',
    timeZone: 'Asia/Hong_Kong',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  HKEX: {
    id: 'HKEX',
    timeZone: 'Asia/Hong_Kong',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  JPX: {
    id: 'JPX',
    timeZone: 'Asia/Tokyo',
    open: [9, 0],
    close: [15, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  TSE: {
    id: 'TSE',
    timeZone: 'Asia/Tokyo',
    open: [9, 0],
    close: [15, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  KRX: {
    id: 'KRX',
    timeZone: 'Asia/Seoul',
    open: [9, 0],
    close: [15, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  KOSPI: {
    id: 'KOSPI',
    timeZone: 'Asia/Seoul',
    open: [9, 0],
    close: [15, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  LSE: {
    id: 'LSE',
    timeZone: 'Europe/London',
    open: [8, 0],
    close: [16, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  XETRA: {
    id: 'XETRA',
    timeZone: 'Europe/Berlin',
    open: [9, 0],
    close: [17, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  ATH: {
    id: 'ATH',
    timeZone: 'Europe/Athens',
    open: [10, 15],
    close: [17, 20],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  FRA: {
    id: 'FRA',
    timeZone: 'Europe/Berlin',
    open: [9, 0],
    close: [17, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  NYSE: {
    id: 'NYSE',
    timeZone: 'America/New_York',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  NASDAQ: {
    id: 'NASDAQ',
    timeZone: 'America/New_York',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  US: {
    id: 'US',
    timeZone: 'America/New_York',
    open: [9, 30],
    close: [16, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  OMX: {
    id: 'OMX',
    timeZone: 'Europe/Stockholm',
    open: [9, 0],
    close: [17, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  STO: {
    id: 'STO',
    timeZone: 'Europe/Stockholm',
    open: [9, 0],
    close: [17, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  NSE: {
    id: 'NSE',
    timeZone: 'Asia/Kolkata',
    open: [9, 15],
    close: [15, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  BSE: {
    id: 'BSE',
    timeZone: 'Asia/Kolkata',
    open: [9, 15],
    close: [15, 30],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  SSE: {
    id: 'SSE',
    timeZone: 'Asia/Shanghai',
    open: [9, 30],
    close: [15, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  SZSE: {
    id: 'SZSE',
    timeZone: 'Asia/Shanghai',
    open: [9, 30],
    close: [15, 0],
    weekdays: [...WEEKDAYS_MON_FRI],
  },
  ADX: {
    id: 'ADX',
    timeZone: 'Asia/Dubai',
    open: [10, 0],
    close: [14, 0],
    weekdays: [0, 1, 2, 3, 4],
  },
  DFM: {
    id: 'DFM',
    timeZone: 'Asia/Dubai',
    open: [10, 0],
    close: [14, 0],
    weekdays: [0, 1, 2, 3, 4],
  },
};

/** DB / vendor exchange codes → canonical session id. */
export const EXCHANGE_CODE_ALIASES: Record<string, string> = {
  TSX: 'TSX',
  TSXV: 'TSXV',
  CVE: 'TSXV',
  ASX: 'ASX',
  HKSE: 'HKSE',
  HKEX: 'HKEX',
  HKG: 'HKSE',
  JPX: 'JPX',
  TSE: 'TSE',
  JP: 'JPX',
  KRX: 'KRX',
  KOSPI: 'KOSPI',
  KQ: 'KRX',
  LSE: 'LSE',
  LON: 'LSE',
  XETRA: 'XETRA',
  ATH: 'ATH',
  GER: 'XETRA',
  DE: 'XETRA',
  NYSE: 'NYSE',
  NASDAQ: 'NASDAQ',
  NMS: 'NASDAQ',
  NGM: 'NASDAQ',
  US: 'US',
  OMX: 'OMX',
  STO: 'STO',
  NSE: 'NSE',
  BSE: 'BSE',
  SSE: 'SSE',
  SZSE: 'SZSE',
  SHH: 'SSE',
  SHZ: 'SZSE',
  ADX: 'ADX',
  DFM: 'DFM',
  // FMP all-exchange-market-hours codes (DB / vendor aliases)
  SGX: 'SES',
  SES: 'SES',
  SWX: 'SIX',
  SIX: 'SIX',
  EBS: 'SIX',
  PAR: 'PAR',
  EPA: 'PAR',
  BME: 'BME',
  MAD: 'BME',
  MIL: 'MIL',
  BIT: 'MIL',
  AMS: 'AMS',
  EAM: 'AMS',
  BRU: 'BRU',
  EBR: 'BRU',
  LIS: 'LIS',
  ELI: 'LIS',
  CPH: 'CPH',
  HEL: 'HEL',
  OSL: 'OSL',
  VIE: 'VIE',
  WSE: 'WSE',
  WAR: 'WSE',
  SAO: 'SAO',
  B3: 'SAO',
  MEX: 'MEX',
  BMV: 'MEX',
  TAI: 'TAI',
  TWSE: 'TAI',
  TWO: 'TWO',
  SET: 'SET',
  JKT: 'JKT',
  IDX: 'JKT',
  KLS: 'KLS',
  MYX: 'KLS',
  NZE: 'NZE',
  NZX: 'NZE',
  JNB: 'JNB',
  JSE: 'JNB',
  SAU: 'SAU',
  TADAWUL: 'SAU',
  DOH: 'DOH',
  QSE: 'DOH',
  IST: 'IST',
  BIST: 'IST',
  EGX: 'EGX',
  TLV: 'TLV',
  TASE: 'TLV',
  SGO: 'SGO',
  BUE: 'BUE',
  BCBA: 'BUE',
  HOSE: 'HOSE',
  BVC: 'BVC',
  KUW: 'KUW',
  KSE: 'KUW',
  AMEX: 'AMEX',
  OTC: 'OTC',
  PNK: 'PNK',
  CNQ: 'CNQ',
  CSE: 'CNQ',
  FSX: 'FSX',
  FRA: 'FSX',
  BER: 'BER',
  HAM: 'HAM',
  STU: 'STU',
  MUN: 'MUN',
  DUS: 'DUS',
  MCX: 'MCX',
  MOEX: 'MCX',
  EURONEXT: 'EURONEXT',
  ENX: 'EURONEXT',
  DUB: 'DUB',
  ISE: 'DUB',
  ICE: 'ICE',
  TAL: 'TAL',
  RIS: 'RIS',
  BUD: 'BUD',
  PRA: 'PRA',
  KOE: 'KOE',
  KOSDAQ: 'KOE',
  AQS: 'AQS',
  IOB: 'IOB',
  FGI: 'FGI',
  FTSE: 'FGI',
  DXE: 'DXE',
  NEO: 'NEO',
  CBOE: 'CBOE',
};

/** Ticker suffix → canonical exchange id (longer suffixes first). */
export const TICKER_SUFFIX_TO_EXCHANGE: ReadonlyArray<{
  suffix: string;
  exchangeId: string;
}> = [
  { suffix: '.V', exchangeId: 'TSXV' },
  { suffix: '.TO', exchangeId: 'TSX' },
  { suffix: '.AX', exchangeId: 'ASX' },
  { suffix: '.AU', exchangeId: 'ASX' },
  { suffix: '.HK', exchangeId: 'HKSE' },
  { suffix: '.T', exchangeId: 'JPX' },
  { suffix: '.JP', exchangeId: 'JPX' },
  { suffix: '.KS', exchangeId: 'KRX' },
  { suffix: '.KQ', exchangeId: 'KOE' },
  { suffix: '.L', exchangeId: 'LSE' },
  { suffix: '.GB', exchangeId: 'LSE' },
  { suffix: '.DE', exchangeId: 'XETRA' },
  { suffix: '.AT', exchangeId: 'ATH' },
  { suffix: '.ST', exchangeId: 'OMX' },
  { suffix: '.NS', exchangeId: 'NSE' },
  { suffix: '.BO', exchangeId: 'BSE' },
  { suffix: '.CN', exchangeId: 'SSE' },
  { suffix: '.SS', exchangeId: 'SSE' },
  { suffix: '.SZ', exchangeId: 'SZSE' },
  { suffix: '.AD', exchangeId: 'ADX' },
  { suffix: '.DU', exchangeId: 'DFM' },
  { suffix: '.SI', exchangeId: 'SES' },
  { suffix: '.SW', exchangeId: 'SIX' },
  { suffix: '.PA', exchangeId: 'PAR' },
  { suffix: '.MC', exchangeId: 'BME' },
  { suffix: '.MI', exchangeId: 'MIL' },
  { suffix: '.AS', exchangeId: 'AMS' },
  { suffix: '.BR', exchangeId: 'BRU' },
  { suffix: '.LS', exchangeId: 'LIS' },
  { suffix: '.HE', exchangeId: 'HEL' },
  { suffix: '.OL', exchangeId: 'OSL' },
  { suffix: '.VI', exchangeId: 'VIE' },
  { suffix: '.WA', exchangeId: 'WSE' },
  { suffix: '.SA', exchangeId: 'SAO' },
  { suffix: '.MX', exchangeId: 'MEX' },
  { suffix: '.TW', exchangeId: 'TAI' },
  { suffix: '.TWO', exchangeId: 'TWO' },
  { suffix: '.BK', exchangeId: 'SET' },
  { suffix: '.JK', exchangeId: 'JKT' },
  { suffix: '.KL', exchangeId: 'KLS' },
  { suffix: '.NZ', exchangeId: 'NZE' },
  { suffix: '.TA', exchangeId: 'TLV' },
  { suffix: '.JO', exchangeId: 'JNB' },
  { suffix: '.SR', exchangeId: 'SAU' },
  { suffix: '.QA', exchangeId: 'DOH' },
  { suffix: '.CO', exchangeId: 'BVC' },
  { suffix: '.BA', exchangeId: 'BUE' },
  { suffix: '.SN', exchangeId: 'SGO' },
  { suffix: '.HM', exchangeId: 'HAM' },
  { suffix: '.F', exchangeId: 'FSX' },
  { suffix: '.BE', exchangeId: 'BER' },
  { suffix: '.MU', exchangeId: 'MUN' },
  { suffix: '.SG', exchangeId: 'STU' },
  { suffix: '.ME', exchangeId: 'MCX' },
];

/** Country display / name → default exchange when DB exchange is missing. */
export const COUNTRY_TO_DEFAULT_EXCHANGE: Record<string, string> = {
  australia: 'ASX',
  canada: 'TSX',
  china: 'SSE',
  'hong kong': 'HKSE',
  hk: 'HKSE',
  japan: 'JPX',
  'south korea': 'KRX',
  korea: 'KRX',
  'united kingdom': 'LSE',
  uk: 'LSE',
  britain: 'LSE',
  ireland: 'LSE',
  germany: 'XETRA',
  france: 'XETRA',
  europe: 'XETRA',
  sweden: 'OMX',
  greece: 'ATH',
  'united arab emirates': 'ADX',
  uae: 'ADX',
  'united states': 'NYSE',
  usa: 'NYSE',
  us: 'NYSE',
  india: 'NSE',
  singapore: 'SES',
  switzerland: 'SIX',
  swiss: 'SIX',
  spain: 'BME',
  italy: 'MIL',
  netherlands: 'AMS',
  holland: 'AMS',
  belgium: 'BRU',
  portugal: 'LIS',
  denmark: 'CPH',
  finland: 'HEL',
  norway: 'OSL',
  austria: 'VIE',
  poland: 'WSE',
  brazil: 'SAO',
  mexico: 'MEX',
  taiwan: 'TAI',
  thailand: 'SET',
  indonesia: 'JKT',
  malaysia: 'KLS',
  'new zealand': 'NZE',
  'south africa': 'JNB',
  'saudi arabia': 'SAU',
  saudi: 'SAU',
  qatar: 'DOH',
  turkey: 'IST',
  egypt: 'EGX',
  israel: 'TLV',
  chile: 'SGO',
  argentina: 'BUE',
  vietnam: 'HOSE',
  colombia: 'BVC',
  kuwait: 'KUW',
  russia: 'MCX',
  czech: 'PRA',
  'czech republic': 'PRA',
  hungary: 'BUD',
  estonia: 'TAL',
  latvia: 'RIS',
  iceland: 'ICE',
};

export type StockSessionInput = {
  ticker?: string | null;
  exchange?: string | null;
  countryNameDisplay?: string | null;
  countryName?: string | null;
};

/**
 * FMP ingest listing symbol (e.g. `CNC.V`, `MGA.TO`).
 * Do not use `canonical_ticker` (e.g. `CNC.CA`) — FMP has no data for catalog symbols.
 */
export function resolveFmpListingTicker(input: {
  ticker?: string | null;
  canonical_ticker?: string | null;
}): string {
  return (input.ticker || '').trim();
}

/** Session + FMP inputs: listing `ticker` + `country_name_display` (+ optional DB `exchange`). */
export function buildStockSessionInput(input: {
  ticker?: string | null;
  canonical_ticker?: string | null;
  exchange?: string | null;
  country_name_display?: string | null;
  country_name?: string | null;
}): StockSessionInput {
  return {
    ticker: resolveFmpListingTicker(input),
    exchange: input.exchange,
    countryNameDisplay: input.country_name_display,
    countryName: input.country_name,
  };
}

export function normalizeExchangeCode(
  code: string | null | undefined
): string | undefined {
  const raw = (code || '').trim().toUpperCase();
  if (!raw) return undefined;
  return EXCHANGE_CODE_ALIASES[raw] || raw;
}

export function resolveExchangeIdFromTicker(
  ticker: string | null | undefined
): string | undefined {
  const upper = (ticker || '').trim().toUpperCase();
  if (!upper) return undefined;

  const chinaExchange = resolveChinaExchangeIdFromCatalogTicker(upper);
  if (chinaExchange) return chinaExchange;

  for (const { suffix, exchangeId } of TICKER_SUFFIX_TO_EXCHANGE) {
    if (upper.endsWith(suffix.toUpperCase())) {
      return exchangeId;
    }
  }

  return undefined;
}

export function resolveExchangeIdFromCountry(
  country: string | null | undefined
): string | undefined {
  const c = (country || '').trim().toLowerCase();
  if (!c || c === 'global') return undefined;

  for (const [key, exchangeId] of Object.entries(COUNTRY_TO_DEFAULT_EXCHANGE)) {
    if (c === key || c.includes(key)) {
      return exchangeId;
    }
  }

  return undefined;
}

/** Resolve internal exchange id (TSXV, ASX, SES, …) from stock metadata. */
export function resolveExchangeId(
  input: StockSessionInput
): string | undefined {
  const fromDb = normalizeExchangeCode(input.exchange);
  if (fromDb) return fromDb;

  const fromTicker = resolveExchangeIdFromTicker(input.ticker);
  if (fromTicker) return fromTicker;

  return resolveExchangeIdFromCountry(
    input.countryNameDisplay || input.countryName
  );
}

export function resolveExchangeSession(
  input: StockSessionInput
): ExchangeSessionDef | undefined {
  const exchangeId = resolveExchangeId(input);
  if (!exchangeId) return undefined;
  return EXCHANGE_SESSIONS[exchangeId];
}
