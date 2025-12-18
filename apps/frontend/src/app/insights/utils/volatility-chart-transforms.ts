import { StocksPriceVolatility } from '@ef-workspace/shared-utility';
import { StocksPriceDataHistory } from '@ef-workspace/shared-utility';
import { startOfDay } from 'date-fns';

export interface VolatilityChartPoint {
  time: Date;
  price?: number;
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
  includePeriods: Array<'30D' | '60D' | '90D'>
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
    { time: number; vol30?: number; vol60?: number; vol90?: number }
  >();

  volatilityData.forEach((v) => {
    if (!v.calc_date) return;
    const period = (v.period || '').trim().toUpperCase() as '30D' | '60D' | '90D';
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
      if (period === '30D') existing.vol30 = value;
      else if (period === '60D') existing.vol60 = value;
      else if (period === '90D') existing.vol90 = value;
    }
    volMap.set(time, existing);
  });

  // Debug logging
  console.log('[VolatilityChart] Inputs:', {
    volCount: volatilityData.length,
    priceCount: priceHistory.length,
    includePeriods
  });

  const points: VolatilityChartPoint[] = Array.from(volMap.entries()).map(([key, entry]) => {
    const price = priceByDate.get(key);
    return {
      time: new Date(key),
      price,
      volatility30Days: entry.vol30,
      volatility60Days: entry.vol60,
      volatility90Days: entry.vol90,
    };
  });

  console.log('[VolatilityChart] Maps:', {
    priceMapSize: priceByDate.size,
    volMapSize: volMap.size,
    intersectionCount: points.filter(p => p.price !== undefined).length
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

