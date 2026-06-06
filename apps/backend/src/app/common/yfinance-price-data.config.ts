const YFINANCE_PRICE_DATA_STOCK_IDS_ENV_KEY = 'YFINANCE_PRICE_DATA_STOCK_IDS';

const parseStockIds = (value?: string) =>
  (value || '')
    .split(',')
    .map((stockId) => Number(stockId.trim()))
    .filter((stockId) => Number.isFinite(stockId));

const getYfinancePriceDataStockIdSet = () => {
  const rawStockIds = process.env[YFINANCE_PRICE_DATA_STOCK_IDS_ENV_KEY];
  return new Set(parseStockIds(rawStockIds));
};

type YfinancePriceDataRow = {
  stock_id?: number | string | null;
  yfinance_closing_price?: number | null;
  yfinance_close_price_change_pct?: number | null;
  yfinance_close_price_change?: number | null;
};

type YfinancePriceHistoryRow = YfinancePriceDataRow & {
  price_local_curr?: number | string | null;
  closing_price_local_curr?: number | string | null;
  day_price_change_local_curr?: number | string | null;
  day_price_change_pct?: number | string | null;
};

export const shouldUseYfinancePriceData = (
  stockId: number | string | null | undefined
) => getYfinancePriceDataStockIdSet().has(Number(stockId));

export const applyYfinancePriceDataConfig = <T extends YfinancePriceDataRow>(
  row: T
): T => {
  if (shouldUseYfinancePriceData(row.stock_id)) {
    return row;
  }

  return {
    ...row,
    yfinance_closing_price: null,
    yfinance_close_price_change_pct: null,
    yfinance_close_price_change: null,
  };
};

export const applyYfinancePriceDataConfigToRows = <
  T extends YfinancePriceDataRow
>(
  rows: T[]
): T[] => rows.map(applyYfinancePriceDataConfig);

export const applyYfinancePriceHistoryConfig = <
  T extends YfinancePriceHistoryRow
>(
  row: T
): T => {
  if (!shouldUseYfinancePriceData(row.stock_id)) {
    return row;
  }

  return {
    ...row,
    price_local_curr: row.yfinance_closing_price ?? row.price_local_curr,
    closing_price_local_curr:
      row.yfinance_closing_price ?? row.closing_price_local_curr,
    day_price_change_local_curr:
      row.yfinance_close_price_change ?? row.day_price_change_local_curr,
    day_price_change_pct:
      row.yfinance_close_price_change_pct ?? row.day_price_change_pct,
  };
};

export const applyYfinancePriceHistoryConfigToRows = <
  T extends YfinancePriceHistoryRow
>(
  rows: T[]
): T[] => rows.map(applyYfinancePriceHistoryConfig);
