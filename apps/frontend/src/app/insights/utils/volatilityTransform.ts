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
  if (!apiData || apiData.length === 0) {
    return null;
  }

  // 1. Filter strictly by the 30D period as requested
  const periodData = apiData.filter((d) => d.period === '30D');

  if (periodData.length === 0) {
    return null;
  }

  // 2. Extract stock and benchmark data
  const stockInfo = periodData[0];

  if (!stockInfo) {
    return null;
  }

  // 3. Transform to component format
  const transformed: VolatilityBenchmarkData[] = [];

  // Determine max volatility for scaling
  // Use the benchmark info from the same row since the API returns joined data
  const benchmarkSymbol = stockInfo.benchmark_symbol || 'Benchmark';
  const benchmarkVol = stockInfo.benchmark_volatility ?? 0;
  const stockVol = stockInfo.stock_volatility ?? 0;

  const volValues = [stockVol, benchmarkVol];
  const maxVolatility = Math.max(...volValues);

  // Add Stock bar
  transformed.push({
    name: stockName || stockInfo.stock_symbol || 'Stock',
    volatility: stockVol,
    maxVolatility,
    multiplier: stockInfo.relative_ratio ?? undefined,
  });

  // Add Benchmark bar if available
  if (benchmarkVol > 0) {
    transformed.push({
      name: benchmarkSymbol,
      volatility: benchmarkVol,
      maxVolatility,
    });
  }

  // 4. Generate description
  const benchmarksForDescription = benchmarkVol > 0 ? [{
    name: benchmarkSymbol,
    multiplier: stockInfo.relative_ratio ?? 0,
  }] : [];

  const description = generateDescription(
    stockName || stockInfo.stock_symbol || 'Stock',
    stockVol,
    benchmarksForDescription,
    '30D'
  );

  // 5. Get last updated
  const lastUpdated = formatLastUpdated(new Date());

  return {
    data: transformed,
    description,
    lastUpdated,
  };
};

