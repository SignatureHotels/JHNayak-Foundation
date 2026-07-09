import type { ExchangeSessionDef } from './exchangeSession.config';
import {
  EXCHANGE_CODE_ALIASES,
  resolveExchangeId,
} from './exchangeSession.config';
import type { StockSessionInput } from './exchangeSession.config';

export type FmpExchangeMarketHoursRow = {
  exchange: string;
  name: string;
  openingHour: string;
  closingHour: string;
  /** Second (afternoon) session for lunch-break markets, e.g. Tokyo/JPX 12:30 PM. */
  openingAdditional?: string;
  /** Second (afternoon) session close; the true daily close for lunch-break markets. */
  closingAdditional?: string;
  timezone: string;
  isMarketOpen: boolean;
};

export type FmpExchangeMarketHoursMap = Record<string, FmpExchangeMarketHoursRow>;

/**
 * Internal / DB exchange id → FMP `exchange` code from all-exchange-market-hours.
 * @see https://financialmodelingprep.com/stable/all-exchange-market-hours
 */
const INTERNAL_TO_FMP_EXCHANGE: Record<string, string> = {
  OMX: 'STO',
  STO: 'STO',
  KRX: 'KSC',
  KOSPI: 'KSC',
  KQ: 'KSC',
  KOE: 'KOE',
  KOSDAQ: 'KOE',
  SSE: 'SHH',
  SHH: 'SHH',
  SZSE: 'SHZ',
  SHZ: 'SHZ',
  HKSE: 'HKSE',
  HKEX: 'HKSE',
  HKG: 'HKSE',
  CVE: 'TSXV',
  LON: 'LSE',
  GER: 'XETRA',
  DE: 'XETRA',
  FRA: 'FSX',
  FSX: 'FSX',
  ATH: 'ATH',
  NMS: 'NASDAQ',
  NGM: 'NASDAQ',
  US: 'NYSE',
  ASE: 'AMEX',
  AMEX: 'AMEX',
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
  MCX: 'MCX',
  MOEX: 'MCX',
  EURONEXT: 'EURONEXT',
  ENX: 'EURONEXT',
  DUB: 'DUB',
  ISE: 'DUB',
  CNQ: 'CNQ',
  CSE: 'CNQ',
  BER: 'BER',
  HAM: 'HAM',
  STU: 'STU',
  MUN: 'MUN',
  DUS: 'DUS',
  ICE: 'ICE',
  TAL: 'TAL',
  RIS: 'RIS',
  BUD: 'BUD',
  PRA: 'PRA',
  AQS: 'AQS',
  IOB: 'IOB',
  FGI: 'FGI',
  FTSE: 'FGI',
  DXE: 'DXE',
  NEO: 'NEO',
  OTC: 'OTC',
  PNK: 'PNK',
  CBOE: 'CBOE',
  JPX: 'JPX',
  TSE: 'JPX',
};

let fmpMarketHoursByExchange: FmpExchangeMarketHoursMap | null = null;

export function setFmpMarketHours(
  hours: FmpExchangeMarketHoursMap | null
): void {
  fmpMarketHoursByExchange = hours;
}

export function getFmpMarketHoursMap(): FmpExchangeMarketHoursMap | null {
  return fmpMarketHoursByExchange;
}

export function resolveFmpExchangeCode(internalExchangeId: string): string {
  const upper = internalExchangeId.trim().toUpperCase();
  return INTERNAL_TO_FMP_EXCHANGE[upper] || EXCHANGE_CODE_ALIASES[upper] || upper;
}

/** True when FMP all-exchange-market-hours includes this exchange (after alias mapping). */
export function exchangeExistsInFmp(
  internalExchangeId: string | undefined,
  map: FmpExchangeMarketHoursMap | null = fmpMarketHoursByExchange
): boolean {
  if (!internalExchangeId || !map) return false;
  const upper = internalExchangeId.trim().toUpperCase();
  const fmpCode = resolveFmpExchangeCode(upper);
  return Boolean(map[fmpCode] || map[upper]);
}

export function lookupFmpMarketHours(
  internalExchangeId: string | undefined
): FmpExchangeMarketHoursRow | undefined {
  if (!internalExchangeId || !fmpMarketHoursByExchange) return undefined;
  const upper = internalExchangeId.trim().toUpperCase();
  const fmpCode = resolveFmpExchangeCode(upper);
  return (
    fmpMarketHoursByExchange[fmpCode] ?? fmpMarketHoursByExchange[upper]
  );
}

export function parseFmpHourString(
  hourStr: string | undefined
): [number, number] | null {
  const raw = (hourStr || '').trim();
  if (!raw || raw.toUpperCase() === 'CLOSED') return null;

  const match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;

  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();

  if (meridiem === 'PM' && hour !== 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;

  return [hour, minute];
}

/** Build session from FMP row when hours are parseable (for trading date / close labels). */
export function resolveExchangeSessionFromFmp(
  input: StockSessionInput
): ExchangeSessionDef | undefined {
  const exchangeId = resolveExchangeId(input);
  const fmpRow = lookupFmpMarketHours(exchangeId);
  if (!fmpRow?.timezone) return undefined;

  const open = parseFmpHourString(fmpRow.openingHour);
  // Lunch-break markets report the real daily close in `closingAdditional`
  // (e.g. Tokyo/JPX 03:30 PM); fall back to `closingHour` for single-session ones.
  const close =
    parseFmpHourString(fmpRow.closingAdditional) ??
    parseFmpHourString(fmpRow.closingHour);
  if (!open || !close) return undefined;

  return {
    id: exchangeId || fmpRow.exchange,
    timeZone: fmpRow.timezone,
    open,
    close,
    weekdays: [1, 2, 3, 4, 5],
  };
}

export function isAnyFmpMarketOpen(): boolean {
  if (!fmpMarketHoursByExchange) return false;
  return Object.values(fmpMarketHoursByExchange).some((row) => row.isMarketOpen);
}
