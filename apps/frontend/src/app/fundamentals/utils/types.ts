export interface FundamentalMetric {
  label: string;
  value: string;
}

export interface FundamentalCardData {
  title: string;
  metrics: FundamentalMetric[];
  isLoading?: boolean;
}

export interface FundamentalCardsData {
  cards: FundamentalCardData[];
}

export interface PriceChartDataPoint {
  month: string;
  price: number;
}

export interface PriceChartData {
  currentPrice: number;
  priceChange: number;
  chartData: PriceChartDataPoint[];
  years?: {
    [year: number]: PriceChartDataPoint[];
  };
}

export interface BarChartDataPoint {
  quarter: string;
  revenue?: number; // Keep generic property for compatibility
  value?: number; // Generic property for any bar chart value
  label?: string;
}

export interface BarChartData {
  currentValue: number;
  valueChange: number;
  chartData: BarChartDataPoint[];
  years?: {
    [year: number]: BarChartDataPoint[];
  };
}

export interface GroupedBarChartDataPoint {
  quarter: string;
  values: number[];
  labels?: string[];
}

export interface GroupedBarChartData {
  currentValue: number;
  valueChange: number;
  chartData: GroupedBarChartDataPoint[];
  years?: {
    [year: number]: GroupedBarChartDataPoint[];
  };
}

export interface StackedBarChartDataPoint {
  month: string;
  cash: number;
  debt: number;
}

export interface StackedBarChartData {
  chartData: StackedBarChartDataPoint[];
  years?: {
    [year: number]: StackedBarChartDataPoint[];
  };
}

export interface RevenueBySegmentDataPoint {
  month: string;
  automotive: number;
  dataCenter: number;
  gaming: number;
  professionalVisualization: number;
}

export interface RevenueBySegmentData {
  chartData: RevenueBySegmentDataPoint[];
  years?: {
    [year: number]: RevenueBySegmentDataPoint[];
  };
}

export interface EarningsOutlookPeriod {
  period: string;
  numberOfEstimates: number;
  avgEstimate: number;
  lowEstimate: number;
  highEstimate: number;
}

export interface EarningsOutlookType {
  currentQtr: EarningsOutlookPeriod;
  currentYear: EarningsOutlookPeriod;
  nextYear: EarningsOutlookPeriod;
}

export interface EarningsOutlookData {
  peRatio: EarningsOutlookType;
  sales: EarningsOutlookType;
}

export interface InsiderTradingTransaction {
  name: string;
  date: string;
  type: 'Buy' | 'Sale';
  price: number;
  transacted: number;
  value: number;
}

export interface CompanyInsiderTradingData {
  transactions: InsiderTradingTransaction[];
}

export interface CompanyProfileData {
  chairman: string;
  website: string;
  sector: string;
  industry: string;
  fullTimeEmployees: number;
  beta: number;
  piotroskiScore: number;
  piotroskiRating: string;
  description: string;
}

export interface CombinationChartDataPoint {
  quarter: string;
  lineValue: number | null; // Value for the line series (e.g., Free Cash Flow)
  barValues: number[]; // Values for the bar series
  barLabels: string[]; // Labels for the bar series
}

export interface CombinationChartData {
  currentValue: number;
  valueChange: number;
  chartData: CombinationChartDataPoint[];
  years?: {
    [year: number]: CombinationChartDataPoint[];
  };
}
