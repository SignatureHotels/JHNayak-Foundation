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

export const buildVolatilityChartPoints = (
  volatilityData: StocksPriceVolatility[],
  priceHistory: StocksPriceDataHistory[],
  includePeriods: Array<'30D' | '60D' | '90D'>
): VolatilityChartPoint[] => {
  const priceByDate = new Map<number, number>();
  priceHistory.forEach((p) => {
    const local = p.closing_price_local_curr ?? p.price_local_curr ?? null;

    if (p.captured_at && local != null) {
      const day = startOfDay(new Date(p.captured_at)).getTime();
      const price =
        typeof local === 'number'
          ? local
          : typeof local === 'string'
            ? parseFloat(local) || 0
            : 0;
      priceByDate.set(day, price);
    }
  });

  const volMap = new Map<
    number,
    { time: Date; vol30?: number; vol60?: number; vol90?: number }
  >();

  volatilityData.forEach((v) => {
    if (!v.calc_date) return;
    const period = (v.period || '').trim().toUpperCase() as '30D' | '60D' | '90D';
    if (includePeriods.length && !includePeriods.includes(period)) return;
    const time = startOfDay(new Date(v.calc_date));
    const key = time.getTime();
    const existing = volMap.get(key) || { time };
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
    volMap.set(key, existing);
  });

  const points: VolatilityChartPoint[] = Array.from(volMap.values()).map((entry) => {
    const price = priceByDate.get(entry.time.getTime());
    return {
      time: entry.time,
      price,
      volatility30Days: entry.vol30,
      volatility60Days: entry.vol60,
      volatility90Days: entry.vol90,
    };
  });

  // Add price-only dates if missing
  priceByDate.forEach((price, timeKey) => {
    if (!volMap.has(timeKey)) {
      points.push({
        time: new Date(timeKey),
        price,
      });
    }
  });

  return points.sort((a, b) => a.time.getTime() - b.time.getTime());
};

