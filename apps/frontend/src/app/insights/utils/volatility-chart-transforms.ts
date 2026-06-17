import { StocksPriceVolatility } from '@ef-workspace/shared-utility';
import { StocksPriceDataHistory } from '@ef-workspace/shared-utility';
import { startOfDay } from 'date-fns';
import type { HistoricalEodRecord } from '../../../api/insights/insights';

/** Map FMP EOD (via insights API) into the shape expected by {@link buildVolatilityChartPoints}. */
export function eodRowsToPriceHistoryForVolChart(
  rows: HistoricalEodRecord[] | undefined
): StocksPriceDataHistory[] {
  if (!rows?.length) return [];
  return rows
    .filter((row) => row && row.date)
    .map((row) => ({
      price_date: row.date,
      captured_at: row.date,
      price_local_curr: row.close,
      closing_price_local_curr: row.close,
    })) as StocksPriceDataHistory[];
}

export interface VolatilityChartPoint {
  time: Date;
  price?: number;
  volatility7Days?: number;
  volatility30Days?: number;
  volatility60Days?: number;
  volatility90Days?: number;
}

// Helper to normalize to Start Of Day (Local Midnight) matching InsightsChart
const toStartOfDay = (dateInput: string | Date | number): number => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return NaN;
  return startOfDay(d).getTime();
};

export const buildVolatilityChartPoints = (
  volatilityData: StocksPriceVolatility[],
  priceHistory: StocksPriceDataHistory[],
  includePeriods: Array<'7D' | '30D' | '60D' | '90D'>
): VolatilityChartPoint[] => {
  const priceByDate = new Map<number, number>();

  priceHistory.forEach((p) => {
    const local = p.closing_price_local_curr ?? p.price_local_curr ?? null;

    // Use price_date if available (from new schema), else captured_at
    const dateStr = p.price_date ?? p.captured_at;
    if (dateStr && local != null) {
      const time = toStartOfDay(dateStr);
      if (Number.isNaN(time)) return;

      const price =
        typeof local === 'number'
          ? local
          : typeof local === 'string'
            ? parseFloat(local) || 0
            : 0;
      priceByDate.set(time, price);
    }
  });

  const volMap = new Map<
    number,
    { time: number; vol7?: number; vol30?: number; vol60?: number; vol90?: number }
  >();

  volatilityData.forEach((v) => {
    if (!v.calc_date) return;
    const period = (v.period || '').trim().toUpperCase() as '7D' | '30D' | '60D' | '90D';
    if (includePeriods.length && !includePeriods.includes(period)) return;

    const time = toStartOfDay(v.calc_date);
    if (Number.isNaN(time)) return;

    const existing = volMap.get(time) || { time: time };
    const value =
      typeof v.volatility === 'number'
        ? v.volatility
        : v.volatility != null
          ? parseFloat(String(v.volatility)) || undefined
          : undefined;

    if (value !== undefined) {
      if (period === '7D') existing.vol7 = value;
      else if (period === '30D') existing.vol30 = value;
      else if (period === '60D') existing.vol60 = value;
      else if (period === '90D') existing.vol90 = value;
    }
    volMap.set(time, existing);
  });



  const points: VolatilityChartPoint[] = Array.from(volMap.entries()).map(([key, entry]) => {
    const price = priceByDate.get(key);
    return {
      time: new Date(key),
      price,
      volatility7Days: entry.vol7,
      volatility30Days: entry.vol30,
      volatility60Days: entry.vol60,
      volatility90Days: entry.vol90,
    };
  });



  // Add price-only dates if missing from volatility data
  priceByDate.forEach((price, dateKey) => {
    if (!volMap.has(dateKey)) {
      points.push({
        time: new Date(dateKey),
        price,
      });
    }
  });

  return points.sort((a, b) => a.time.getTime() - b.time.getTime());
};

