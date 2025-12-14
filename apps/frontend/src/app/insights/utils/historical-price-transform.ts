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

/**
 * Aggregate points to monthly closing prices (last price of each month)
 */
const aggregateToMonthly = (
  points: PriceChartPoint[],
  startDate?: Date
): PriceChartPoint[] => {
  if (points.length === 0) return [];

  // Sort points by time to ensure we process them chronologically
  const sortedPoints = [...points].sort((a, b) => a.time.getTime() - b.time.getTime());

  const monthlyMap = new Map<string, PriceChartPoint>();

  sortedPoints.forEach((point) => {
    const monthKey = `${point.time.getFullYear()}-${point.time.getMonth()}`;
    const existing = monthlyMap.get(monthKey);

    // Keep the last (most recent) point of each month
    if (!existing || point.time.getTime() > existing.time.getTime()) {
      monthlyMap.set(monthKey, point);
    }
  });

  // Get the most recent point from the original sorted array
  const mostRecentPoint = sortedPoints[sortedPoints.length - 1];

  // Build monthly points array
  const monthlyPoints = Array.from(monthlyMap.values()).sort(
    (a, b) => a.time.getTime() - b.time.getTime()
  );

  // Ensure the most recent point is included (replace if same month, add if different month)
  if (mostRecentPoint && monthlyPoints.length > 0) {
    const mostRecentMonthKey = `${mostRecentPoint.time.getFullYear()}-${mostRecentPoint.time.getMonth()}`;
    const lastPoint = monthlyPoints[monthlyPoints.length - 1];
    const lastMonthKey = `${lastPoint.time.getFullYear()}-${lastPoint.time.getMonth()}`;

    if (lastMonthKey === mostRecentMonthKey) {
      // Replace if same month but more recent
      if (mostRecentPoint.time.getTime() > lastPoint.time.getTime()) {
        monthlyPoints[monthlyPoints.length - 1] = mostRecentPoint;
      }
    } else {
      // Add if different month
      monthlyPoints.push(mostRecentPoint);
    }
  }

  // Data filling removed to show actual gaps
  return monthlyPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
}



/**
 * Aggregate points to yearly closing prices (last price of each year)
 */
const aggregateToYearly = (points: PriceChartPoint[]): PriceChartPoint[] => {
  if (points.length === 0) return [];

  const yearlyMap = new Map<number, PriceChartPoint>();

  points.forEach((point) => {
    const year = point.time.getFullYear();
    const existing = yearlyMap.get(year);

    // Keep the last (most recent) point of each year
    if (!existing || point.time.getTime() > existing.time.getTime()) {
      yearlyMap.set(year, point);
    }
  });

  const yearlyPoints = Array.from(yearlyMap.values()).sort(
    (a, b) => a.time.getTime() - b.time.getTime()
  );

  // Data filling removed to show actual gaps

  return yearlyPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
};

export const downsamplePoints = (
  points: PriceChartPoint[],
  timeframe: Timeframe,
  startDate?: Date
): PriceChartPoint[] => {
  if (timeframe === 'today') return points;

  // For 6m and 1y, use monthly closing prices with forward-filling
  if (timeframe === '6m' || timeframe === '1y') {
    return aggregateToMonthly(points, startDate);
  }

  // For 5y and 10y, use yearly closing prices
  if (timeframe === '5y' || timeframe === '10y') {
    return aggregateToYearly(points);
  }

  // Fallback to simple downsampling for other cases
  const maxPoints = MAX_POINTS[timeframe] ?? 200;
  if (points.length <= maxPoints) return points;
  const step = Math.ceil(points.length / maxPoints);
  const down: PriceChartPoint[] = [];
  for (let i = 0; i < points.length; i += step) {
    down.push(points[i]);
  }
  return down;
};


