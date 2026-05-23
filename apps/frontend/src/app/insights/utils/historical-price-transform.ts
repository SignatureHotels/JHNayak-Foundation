import { PriceChartPoint } from './price-chart-transforms';

export type Timeframe = 'today' | '1w' | '1m' | '2m' | '6m' | '1y' | '5y' | '10y';

const MAX_POINTS: Record<Exclude<Timeframe, 'today'>, number> = {
  '1w': 100,
  '1m': 200,
  '2m': 240,
  '6m': 400,
  '1y': 400,
  '5y': 200,
  '10y': 200,
};

export const buildHistoricalPricePoints = (
  history: Array<{
    captured_at?: string | null;
    price_usd?: number | string | null;
  }>,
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

/**
 * Downsample points by bucketing them into a target number of points.
 * - Takes the LAST point of the bucket for Prices (Close price).
 * - SUMS the Volume of the bucket.
 * - Recalculates Change fields relative to the previous bucket.
 */
const downsampleWithBuckets = (
  points: PriceChartPoint[],
  maxPoints: number
): PriceChartPoint[] => {
  if (points.length <= maxPoints) return points;

  const bucketSize = points.length / maxPoints;
  const result: PriceChartPoint[] = [];

  for (let i = 0; i < maxPoints; i++) {
    const startIndex = Math.floor(i * bucketSize);
    const endIndex = Math.min(Math.floor((i + 1) * bucketSize), points.length);

    if (startIndex >= endIndex) continue;

    const chunk = points.slice(startIndex, endIndex);
    const lastPoint = chunk[chunk.length - 1]; // Use close price of the bucket

    // Sum volume within the bucket
    const totalVolume = chunk.reduce((sum, p) => sum + (p.volume || 0), 0);

    result.push({
      ...lastPoint,
      volume: totalVolume,
    });
  }

  // Recalculate change fields relative to the new downsampled series
  for (let i = 0; i < result.length; i++) {
    const prev = i > 0 ? result[i - 1] : null;
    const curr = result[i];

    if (curr.stock !== undefined && prev?.stock !== undefined) {
      curr.stockChange = curr.stock - prev.stock;
    } else {
      curr.stockChange = undefined;
    }

    if (curr.peer !== undefined && prev?.peer !== undefined) {
      curr.peerChange = curr.peer - prev.peer;
    } else {
      curr.peerChange = undefined;
    }

    if (curr.benchmark !== undefined && prev?.benchmark !== undefined) {
      curr.benchmarkChange = curr.benchmark - prev.benchmark;
    } else {
      curr.benchmarkChange = undefined;
    }

    if (curr.forex !== undefined && prev?.forex !== undefined) {
      curr.forexChange = curr.forex - prev.forex;
    } else {
      curr.forexChange = undefined;
    }

    if (curr.marketIndex !== undefined && prev?.marketIndex !== undefined) {
      curr.marketIndexChange = curr.marketIndex - prev.marketIndex;
    } else {
      curr.marketIndexChange = undefined;
    }
  }

  return result;
};

export const downsamplePoints = (
  points: PriceChartPoint[],
  timeframe: Timeframe,
  startDate?: Date
): PriceChartPoint[] => {
  if (timeframe === 'today') {
    return downsampleWithBuckets(points, 300);
  }

  const maxPoints = MAX_POINTS[timeframe] ?? 200;
  return downsampleWithBuckets(points, maxPoints);
};
