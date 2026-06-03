export interface EarningsCalendarQuery {
  from?: string;
  to?: string;
  symbol?: string;
  scope?: 'ef' | 'all';
}

export interface EarningsCalendarItem {
  symbol: string;
  date: string;
  epsActual: number | null;
  epsEstimated: number | null;
  revenueActual: number | null;
  revenueEstimated: number | null;
  lastUpdated: string | null;
  stock_id: number;
  ticker: string;
  company_name: string;
  country_name: string | null;
  country_name_display: string | null;
  canonical_ticker: string | null;
  logo_url: string | null;
}

export type EarningsCalendarResponse = EarningsCalendarItem[];
