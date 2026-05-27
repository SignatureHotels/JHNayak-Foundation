export interface SummarySection {
  heading: string;
  points: string[];
  details?: {
    label: string;
    value: string;
  }[];
}

export interface QuarterlyReport {
  id: string;
  year: number;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  title: string;
  date: string; // Format: "MMM DD, YYYY"
  isSelected?: boolean;
  duration?: string; // Format: "43:00"
  summary?: SummarySection[];
  audio_url?: string;
  company_name?: string;
  ticker?: string;
  stock_price?: string;
  currency_code?: string;
  transcript_type?: string;
  stock_id?: number | null;
  document_url?: string;
}

export interface QuarterlyReportGroup {
  id: string;
  year: number;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  date: string;
  reports: QuarterlyReport[];
  company_name?: string;
  ticker?: string;
  stock_price?: string;
  currency_code?: string;
  stock_id?: number | null;
}

export interface StockIndexData {
  id: string;
  name: string;
  change: string; // Percentage change, e.g., "-0.54%"
}

export type TabType = 'summary' | 'full-transcript' | string;
export type DocumentViewMode = 'summary' | 'pdf';

export interface TabItem {
  id: string;
  label: string;
  isAiGenerated?: boolean;
}
