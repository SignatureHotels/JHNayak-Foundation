import { StockCard } from '../../mock-data/StockData';
import { formatLongDate } from '../../../../utils';

export interface EarningsData {
  revenue: number; // in billions
  eps: number; // earnings per share
  date: string;
  daysUntil: number;
}

export interface EarningsWithActuals {
  quarter: string;
  date: string;
  revenueEstimate: number; // in billions
  revenueActual: number; // in billions
  revenueBeatPercent: number;
  epsEstimate: number;
  epsActual: number;
  epsBeatPercent: number;
}

export interface QuarterData {
  quarter: string;
  revenue: number;
  eps: number;
}

export interface CompanyEarningsInfo {
  stock: StockCard;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  nextEarnings: EarningsData;
  currentEarnings: EarningsWithActuals | null; // Current/latest quarter with actuals
  previousEarnings: EarningsWithActuals[]; // Historical quarters with actuals
  quarters: QuarterData[];
  revenueEstimate: number; // in billions
  epsEstimate: number;
}

// Generate dummy earnings data for a stock
export const generateCompanyEarningsData = (
  stock: StockCard
): CompanyEarningsInfo => {
  // Generate random but realistic data based on stock
  const basePrice = 100 + Math.random() * 200;
  const priceChange = (Math.random() - 0.5) * 10;
  const priceChangePercent = (priceChange / basePrice) * 100;

  // Calculate days until next earnings (0-30 days)
  const daysUntil = Math.floor(Math.random() * 30);
  const nextEarningsDate = new Date();
  nextEarningsDate.setDate(nextEarningsDate.getDate() + daysUntil);

  // Generate current earnings (most recent quarter with actuals)
  const currentEarningsDate = new Date();
  currentEarningsDate.setMonth(currentEarningsDate.getMonth() - 1);
  const baseRevenueEstimate = 70 + Math.random() * 10; // 70-80 billion
  const baseEpsEstimate = 2 + Math.random() * 0.5; // 2-2.5
  const revenueActual = baseRevenueEstimate * (1 + (Math.random() * 0.15 + 0.02)); // 2-17% beat
  const epsActual = baseEpsEstimate * (1 + (Math.random() * 0.25 + 0.05)); // 5-30% beat
  const revenueBeatPercent = ((revenueActual - baseRevenueEstimate) / baseRevenueEstimate) * 100;
  const epsBeatPercent = ((epsActual - baseEpsEstimate) / baseEpsEstimate) * 100;

  const currentEarnings: EarningsWithActuals = {
    quarter: 'Q3 2024',
    date: formatLongDate(currentEarningsDate),
    revenueEstimate: baseRevenueEstimate,
    revenueActual,
    revenueBeatPercent,
    epsEstimate: baseEpsEstimate,
    epsActual,
    epsBeatPercent,
  };

  // Generate historical earnings (previous 4 quarters)
  const previousEarnings: EarningsWithActuals[] = [];
  const quarterLabels = ['Q2 2024', 'Q1 2024', 'Q4 2023', 'Q3 2023'];
  const monthsAgo = [4, 7, 10, 13];

  for (let i = 0; i < 4; i++) {
    const histDate = new Date();
    histDate.setMonth(histDate.getMonth() - monthsAgo[i]);
    
    const histRevenueEstimate = 70 + Math.random() * 10;
    const histEpsEstimate = 2 + Math.random() * 0.5;
    const histRevenueActual = histRevenueEstimate * (1 + (Math.random() * 0.2 - 0.05)); // -5% to 15%
    const histEpsActual = histEpsEstimate * (1 + (Math.random() * 0.5 - 0.1)); // -10% to 40%
    const histRevenueBeatPercent = ((histRevenueActual - histRevenueEstimate) / histRevenueEstimate) * 100;
    const histEpsBeatPercent = ((histEpsActual - histEpsEstimate) / histEpsEstimate) * 100;

    previousEarnings.push({
      quarter: quarterLabels[i],
      date: formatLongDate(histDate),
      revenueEstimate: histRevenueEstimate,
      revenueActual: histRevenueActual,
      revenueBeatPercent: histRevenueBeatPercent,
      epsEstimate: histEpsEstimate,
      epsActual: histEpsActual,
      epsBeatPercent: histEpsBeatPercent,
    });
  }

  // Generate quarter data (last 5 quarters) for chart
  const quarters: QuarterData[] = [];
  const chartQuarterLabels = ['Q4 2024', 'Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025'];
  
  for (let i = 0; i < 5; i++) {
    const baseRevenue = 1 + Math.random() * 5; // 1-6 billion
    const baseEps = 0.5 + Math.random() * 3; // 0.5-3.5
    
    // Add some trend (slight increase over time)
    const trend = i * 0.2;
    
    quarters.push({
      quarter: chartQuarterLabels[i],
      revenue: baseRevenue + trend,
      eps: baseEps + trend * 0.3,
    });
  }

  return {
    stock,
    currentPrice: basePrice,
    priceChange,
    priceChangePercent,
    nextEarnings: {
      revenue: quarters[4].revenue + (Math.random() - 0.5) * 0.5,
      eps: quarters[4].eps + (Math.random() - 0.5) * 0.2,
      date: formatLongDate(nextEarningsDate),
      daysUntil,
    },
    currentEarnings,
    previousEarnings,
    quarters,
    revenueEstimate: quarters[4].revenue,
    epsEstimate: quarters[4].eps,
  };
};

