import { StockCard } from '../../mock-data/StockData';

export interface EarningsData {
  revenue: number; // in billions
  eps: number; // earnings per share
  date: string;
  daysUntil: number;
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
  previousEarnings: EarningsData;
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

  // Previous earnings date (3 months ago)
  const prevEarningsDate = new Date();
  prevEarningsDate.setMonth(prevEarningsDate.getMonth() - 3);

  // Generate quarter data (last 5 quarters)
  const quarters: QuarterData[] = [];
  const quarterLabels = ['Q4 2024', 'Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025'];
  
  for (let i = 0; i < 5; i++) {
    const baseRevenue = 1 + Math.random() * 5; // 1-6 billion
    const baseEps = 0.5 + Math.random() * 3; // 0.5-3.5
    
    // Add some trend (slight increase over time)
    const trend = i * 0.2;
    
    quarters.push({
      quarter: quarterLabels[i],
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
      date: nextEarningsDate.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      daysUntil,
    },
    previousEarnings: {
      revenue: quarters[0].revenue,
      eps: quarters[0].eps,
      date: prevEarningsDate.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      daysUntil: 0,
    },
    quarters,
    revenueEstimate: quarters[4].revenue,
    epsEstimate: quarters[4].eps,
  };
};

