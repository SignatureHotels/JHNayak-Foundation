export interface FinancialMetric {
  label: string;
  value: string;
}

export interface ExecutiveSummary {
  id: number;
  title: string;
  metrics: FinancialMetric[];
  description: string;
}

export interface AISuggestion {
  text: string;
}

export interface GrowthDataPoint {
  year: string;
  value: number;
  displayValue: string;
}

export interface Prompt {
  id: string;
  text: string;
  timestamp: Date;
  isEditable?: boolean;
}

export interface ResearchSummaryData {
  executiveSummary: ExecutiveSummary;
  aiSuggestion: AISuggestion;
  growthData: GrowthDataPoint[];
}

