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
  
  // Fill missing months with last available price to keep line continuous
  if (monthlyPoints.length > 0 && startDate) {
    const filledPoints: PriceChartPoint[] = [];
    const now = new Date();
    const start = new Date(startDate);
    start.setDate(1); // Start of first month
    start.setHours(0, 0, 0, 0);
    
    // Create a map for quick lookup
    const pointsByMonth = new Map<string, PriceChartPoint>();
    monthlyPoints.forEach((point) => {
      const monthKey = `${point.time.getFullYear()}-${point.time.getMonth()}`;
      pointsByMonth.set(monthKey, point);
    });
    
    // Iterate through each month from start to now
    let currentMonth = new Date(start);
    let lastAvailablePrice: PriceChartPoint | null = null;
    
    while (currentMonth <= now) {
      const monthKey = `${currentMonth.getFullYear()}-${currentMonth.getMonth()}`;
      const existingPoint = pointsByMonth.get(monthKey);
      
      if (existingPoint) {
        // Use the actual data point
        filledPoints.push(existingPoint);
        lastAvailablePrice = existingPoint;
      } else if (lastAvailablePrice) {
        // Forward-fill with last available price
        // Create a new point with the same price but current month's date
        const filledPoint: PriceChartPoint = {
          time: new Date(currentMonth),
          stock: lastAvailablePrice.stock,
          peer: lastAvailablePrice.peer,
          benchmark: lastAvailablePrice.benchmark,
          forex: lastAvailablePrice.forex,
          volume: lastAvailablePrice.volume,
        };
        filledPoints.push(filledPoint);
      }
      
      // Move to next month (create new Date to avoid mutation issues)
      currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    }
    
    return filledPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
  }
  
  return monthlyPoints.sort((a, b) => a.time.getTime() - b.time.getTime());
};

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
  
  // If the last point is not in the current year, fill the missing years with the last price
  const now = new Date();
  const currentYear = now.getFullYear();
  const lastPoint = yearlyPoints[yearlyPoints.length - 1];
  if (lastPoint) {
    const lastYear = lastPoint.time.getFullYear();
    for (let year = lastYear + 1; year <= currentYear; year++) {
      const fillPoint: PriceChartPoint = {
        time: new Date(year, 0, 1),
        stock: lastPoint.stock,
        peer: lastPoint.peer,
        benchmark: lastPoint.benchmark,
        forex: lastPoint.forex,
        volume: lastPoint.volume,
      };
      yearlyPoints.push(fillPoint);
    }
  }
  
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


