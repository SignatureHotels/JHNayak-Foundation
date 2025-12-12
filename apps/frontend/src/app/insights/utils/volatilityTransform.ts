import { StockVsBenchmarkVolatility } from '@ef-workspace/shared-utility';
import { VolatilityBenchmarkData } from './types';

export interface TransformedVolatilityData {
  data: VolatilityBenchmarkData[];
  description: string;
  lastUpdated: string;
}

// Format last updated time
const formatLastUpdated = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) {
    return 'Last updated just now';
  } else if (diffMins === 1) {
    return 'Last updated 1min ago';
  } else if (diffMins < 60) {
    return `Last updated ${diffMins}min ago`;
  } else {
    const diffHours = Math.floor(diffMins / 60);
    return diffHours === 1
      ? 'Last updated 1hr ago'
      : `Last updated ${diffHours}hr ago`;
  }
};

// Generate description from volatility data
const generateDescription = (
  stockName: string,
  stockVolatility: number,
  benchmarks: Array<{ name: string; multiplier: number }>,
  period: string
): string => {
  if (benchmarks.length === 0) {
    return `${stockName}'s volatility data is available.`;
  }

  // Find highest multiplier
  const validBenchmarks = benchmarks.filter(b => b.multiplier > 0);
  if (validBenchmarks.length === 0) {
    return `${stockName}'s volatility data is available.`;
  }

  const highestMultiplier = Math.max(
    ...validBenchmarks.map(b => b.multiplier)
  );

  // Find benchmark with highest multiplier
  const highestBenchmark = validBenchmarks.find(
    b => b.multiplier === highestMultiplier
  );

  if (!highestBenchmark) {
    return `${stockName}'s volatility data is available.`;
  }

  // Generate descriptive text
  const multiplierText = highestMultiplier.toFixed(1);
  const benchmarkName = highestBenchmark.name;

  // Determine risk level
  let riskText = '';
  if (highestMultiplier >= 2.0) {
    riskText = 'indicating significantly greater short-term risk';
  } else if (highestMultiplier >= 1.5) {
    riskText = 'indicating greater short-term risk';
  } else {
    riskText = 'indicating moderate short-term risk';
  }

  // Determine period label for description
  const periodLabel = period === '30D' ? '30-day' : period === '60D' ? '60-day' : period === '90D' ? '90-day' : period === '1D' ? '1-day' : `${period} period`;
  
  return `${stockName}'s ${periodLabel} volatility is ${multiplierText}x higher than ${benchmarkName}, ${riskText}. Investors should monitor regulatory and FX events closely as key drivers.`;
};

// Transform API data to component format
export const transformVolatilityData = (
  apiData: StockVsBenchmarkVolatility[],
  preferredPeriod = '30D',
  stockName?: string
): TransformedVolatilityData | null => {
  let period = preferredPeriod;
  if (!apiData || apiData.length === 0) {
    return null;
  }

  // 1. Filter by period
  let periodData = apiData.filter((d) => d.period === period);

  // If no data for requested period, try to find any available period
  if (periodData.length === 0) {
    // Try fallback periods in order: 30D -> 60D -> 90D -> 1D
    const fallbackPeriods = ['30D', '60D', '90D', '1D'];
    for (const fallbackPeriod of fallbackPeriods) {
      if (fallbackPeriod !== period) {
        const fallbackData = apiData.filter((d) => d.period === fallbackPeriod);
        if (fallbackData.length > 0) {
          periodData = fallbackData;
          // Update period for description generation
          period = fallbackPeriod;
          break;
        }
      }
    }
  }

  if (periodData.length === 0) {
    return null;
  }

  // 2. Extract stock data (all rows have same stock data for the period)
  const stockData = periodData[0];
  const stockVolatility = stockData.stock_volatility;
  const stockSymbol = stockData.stock_symbol;

  if (
    stockVolatility === null ||
    stockVolatility === undefined ||
    isNaN(stockVolatility) ||
    !stockSymbol
  ) {
    return null;
  }

  // 3. Group by benchmark (using Map to handle duplicates)
  const benchmarkMap = new Map<string, StockVsBenchmarkVolatility>();
  periodData.forEach((d) => {
    if (
      d.benchmark_symbol &&
      d.benchmark_volatility !== null &&
      d.benchmark_volatility !== undefined &&
      !isNaN(d.benchmark_volatility)
    ) {
      // Use benchmark_symbol as key, keep the one with valid relative_ratio if available
      const existing = benchmarkMap.get(d.benchmark_symbol);
      if (
        !existing ||
        (d.relative_ratio !== null &&
          d.relative_ratio !== undefined &&
          !isNaN(d.relative_ratio))
      ) {
        benchmarkMap.set(d.benchmark_symbol, d);
      }
    }
  });

  // 4. Calculate max volatility across all items
  const allVolatilities = [
    stockVolatility,
    ...Array.from(benchmarkMap.values()).map((d) => d.benchmark_volatility),
  ].filter(
    (v): v is number => v !== null && v !== undefined && !isNaN(v)
  );

  if (allVolatilities.length === 0) {
    return null;
  }

  const maxVolatility = Math.max(...allVolatilities);

  // 5. Transform to component format
  const transformed: VolatilityBenchmarkData[] = [];

  // Add stock bar (first, as it's usually the highest)
  transformed.push({
    name: stockName || stockSymbol || 'Stock',
    volatility: stockVolatility,
    maxVolatility,
  });

  // Add benchmark bars
  benchmarkMap.forEach((data, benchmarkSymbol) => {
    // Clean benchmark symbol (remove ^ prefix if present)
    const cleanName = benchmarkSymbol.replace(/^\^/, '');
    const benchmarkVolatility = data.benchmark_volatility;
    
    // Ensure benchmark_volatility is valid
    if (
      benchmarkVolatility !== null &&
      benchmarkVolatility !== undefined &&
      !isNaN(benchmarkVolatility)
    ) {
      transformed.push({
        name: cleanName,
        volatility: benchmarkVolatility,
        maxVolatility,
        multiplier:
          data.relative_ratio !== null &&
          data.relative_ratio !== undefined &&
          !isNaN(data.relative_ratio)
            ? data.relative_ratio
            : undefined,
      });
    }
  });

  // 6. Sort by volatility (descending) - highest first
  transformed.sort((a, b) => b.volatility - a.volatility);

  // 7. Generate description
  const benchmarksForDescription = Array.from(benchmarkMap.values())
    .map((d) => ({
      name: d.benchmark_symbol?.replace(/^\^/, '') || '',
      multiplier: d.relative_ratio || 0,
    }))
    .filter((b) => b.multiplier > 0);

  const description = generateDescription(
    stockName || stockSymbol || 'Stock',
    stockVolatility,
    benchmarksForDescription,
    period
  );

  // 8. Get last updated (use current time as fallback, API should provide this)
  // TODO: Extract from API response metadata if available
  const lastUpdated = formatLastUpdated(new Date());

  return {
    data: transformed,
    description,
    lastUpdated,
  };
};

