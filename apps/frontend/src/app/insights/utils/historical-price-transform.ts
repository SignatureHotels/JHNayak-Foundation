import { PriceChartPoint } from './price-chart-transforms';

export type Timeframe = 'today' | '6m' | '1y' | '5y' | '10y';

const MAX_POINTS: Record<Exclude<Timeframe, 'today'>, number> = {
  '6m': 400,
  '1y': 400,
  '5y': 200,
  '10y': 200,
};

export const buildHistoricalPricePoints = (
  history: Array<{ captured_at?: string | null; price_usd?: number | string | null }>,
  startDate?: Date
): PriceChartPoint[] => {
  return history
    .map((h) => {
      if (!h.captured_at || h.price_usd == null) return null;
      const iso = h.captured_at.includes('T')
        ? h.captured_at
        : h.captured_at.replace(' ', 'T');
      const t = new Date(iso);
      if (Number.isNaN(t.getTime())) return null;
      if (startDate && t < startDate) return null;
      const price = Number(h.price_usd);
      if (Number.isNaN(price)) return null;
      return {
        time: t,
        stock: price,
      } as PriceChartPoint;
    })
    .filter((p): p is PriceChartPoint => !!p)
    .sort((a, b) => a.time.getTime() - b.time.getTime());
};

export const downsamplePoints = (
  points: PriceChartPoint[],
  timeframe: Timeframe
): PriceChartPoint[] => {
  if (timeframe === 'today') return points;
  const maxPoints = MAX_POINTS[timeframe] ?? 200;
  if (points.length <= maxPoints) return points;
  const step = Math.ceil(points.length / maxPoints);
  const down: PriceChartPoint[] = [];
  for (let i = 0; i < points.length; i += step) {
    down.push(points[i]);
  }
  return down;
};


