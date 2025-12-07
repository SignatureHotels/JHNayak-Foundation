/**
 * Period Filter Types
 * These match the filter options in FilterSection
 */
export type FilterPeriod = 'Quarterly' | 'Quarterly (TTM)' | 'Annually';

/**
 * Maps frontend filter period to API period_type values
 * Based on database structure:
 * - "Quarterly (TTM)" → period_type: "ttm"
 * - "Quarterly" → period_type: "Daily" (will be aggregated by quarter)
 * - "Annually" → period_type: "Daily" (will be aggregated by year)
 */
export const PERIOD_TYPE_MAP: Record<FilterPeriod, string[]> = {
  'Quarterly (TTM)': ['ttm'],
  'Quarterly': ['Daily'], // Will filter Daily data and aggregate by quarter
  'Annually': ['Daily'], // Will filter Daily data and aggregate by year
};

/**
 * Checks if a period_type matches the selected filter
 */
export const matchesPeriodFilter = (
  periodType: string | undefined,
  periodLabel: string | undefined,
  selectedPeriod: FilterPeriod
): boolean => {
  if (!periodType) return false;

  const allowedTypes = PERIOD_TYPE_MAP[selectedPeriod];
  
  // For TTM, exact match
  if (selectedPeriod === 'Quarterly (TTM)') {
    return periodType === 'ttm' && periodLabel === 'TTM';
  }

  // For Quarterly and Annually, we accept Daily data
  // The aggregation will happen in the transformation layer
  if (selectedPeriod === 'Quarterly' || selectedPeriod === 'Annually') {
    return periodType === 'Daily';
  }

  return allowedTypes.includes(periodType);
};

/**
 * Determines if a date string represents a quarter end
 */
export const isQuarterEnd = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1; // 1-12
  return month === 3 || month === 6 || month === 9 || month === 12;
};

/**
 * Determines if a date string represents a year end
 */
export const isYearEnd = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1; // 1-12
  return month === 12;
};

/**
 * Gets quarter label from date string (e.g., "2025-03-31" → "Q1 2025")
 */
export const getQuarterLabel = (dateStr: string): string => {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  
  let quarter: string;
  if (month <= 3) quarter = 'Q1';
  else if (month <= 6) quarter = 'Q2';
  else if (month <= 9) quarter = 'Q3';
  else quarter = 'Q4';
  
  return `${quarter} ${year}`;
};

/**
 * Gets year label from date string (e.g., "2025-12-31" → "2025")
 */
export const getYearLabel = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.getFullYear().toString();
};

