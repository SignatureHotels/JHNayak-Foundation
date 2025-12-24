export interface ReadOnlyMetric {
  label: string;
  value: string;
}

export interface AssumptionField {
  label: string;
  subLabel?: string;
  description?: string;
  value: string;
  type: 'currency' | 'percentage' | 'number';
  showValidation?: boolean;
  isReadOnly?: boolean;
  placeholder?: string;
}

export interface AssumptionsData {
  readOnlyMetrics: ReadOnlyMetric[];
  assumptions: AssumptionField[];
}

export interface ProjectionDataPoint {
  x: string;
  y: number;
}

export interface ProjectionCalculationResults {
  returnFromTodaysPrice: number;
  entryPriceFor30PercentReturn: number;
}

export interface ProjectionData {
  calculationResults: ProjectionCalculationResults;
  chartData: ProjectionDataPoint[];
}

export type ProjectionScenario = 'Base' | 'Bear' | 'Bull';

export interface ProjectionCardData {
  companyName: string;
  stockPrice: number;
  marketCap: string;
  sharesOutstanding: string;
  activeScenario: ProjectionScenario;
}

export type ProjectionYear = '2029' | '2030' | '2031' | '2032' | '2033';

export type ProjectionMetricType =
  | 'REVENUE'
  | 'REV_GROWTH'
  | 'NET_INCOME'
  | 'NET_INC_GROWTH'
  | 'NET_INC_MARGINS'
  | 'EPS'
  | 'PE_LOW_EST'
  | 'PE_HIGH_EST'
  | 'SHARE_PRICE_LOW'
  | 'SHARE_PRICE_HIGH'
  | 'CAGR_LOW'
  | 'CAGR_HIGH';

export type CellValueType = 'currency' | 'percentage' | 'number' | 'empty' | 'editable';

export interface ProjectionTableCell {
  value: string | number | null;
  type: CellValueType;
  isEditable?: boolean;
}

export interface ProjectionTableRow {
  metric: ProjectionMetricType;
  label: string;
  values: Record<ProjectionYear, ProjectionTableCell>;
}

export interface ProjectionTableData {
  rows: ProjectionTableRow[];
}

