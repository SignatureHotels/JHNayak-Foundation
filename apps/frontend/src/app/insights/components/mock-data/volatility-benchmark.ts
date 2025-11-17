import { VolatilityBenchmarkData } from '../../utils/types';

// Volatility benchmark data
export const volatilityBenchmarkData: VolatilityBenchmarkData[] = [
  {
    name: 'Microport',
    volatility: 1.8,
    maxVolatility: 2.0,
    multiplier: 1.8,
  },
  {
    name: 'HSI',
    volatility: 1.0,
    maxVolatility: 2.0,
  },
  {
    name: 'Medtronics',
    volatility: 0.6,
    maxVolatility: 2.0,
  },
];

// Description text
export const VOLATILITY_BENCHMARK_DESCRIPTION =
  "MicroPort's 30-day volatility is 1.8x higher than HSI and Medtronic, indicating greater short-term risk. Investors should monitor regulatory and FX events closely as key drivers.";

// Last updated text
export const LAST_UPDATED = 'Last updated 12min ago';

