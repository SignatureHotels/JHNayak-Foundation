/**
 * Formats a number as a percentage
 * @param value - The number to format (can be a decimal like 0.15 for 15%)
 * @param decimals - Number of decimal places (default: 2)
 * @param includeSign - Whether to include + sign for positive values (default: false)
 * @returns Formatted percentage string (e.g., "15.00%" or "+15.00%")
 */
export const formatPercentage = (
  value: number | string | null | undefined,
  decimals: number = 2,
  includeSign: boolean = false
): string => {
  if (value === null || value === undefined) {
    return '0.00%';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return 'NAN%';
  }

  const formatted = numValue.toFixed(decimals);
  const sign = includeSign && numValue > 0 ? '+' : '';

  return `${sign}${formatted}%`;
};

/**
 * Formats a decimal value as a percentage (multiplies by 100)
 * @param value - The decimal value (e.g., 0.15 for 15%)
 * @param decimals - Number of decimal places (default: 2)
 * @param includeSign - Whether to include + sign for positive values (default: false)
 * @returns Formatted percentage string
 */
export const formatPercentageFromDecimal = (
  value: number | null | undefined,
  decimals: number = 2,
  includeSign: boolean = false
): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0.00%';
  }

  const percentage = value * 100;
  return formatPercentage(percentage, decimals, includeSign);
};

/**
 * Formats a percentage change with appropriate sign
 * @param value - The percentage change value
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted percentage change string (e.g., "+5.25%" or "-3.10%")
 */
export const formatPercentageChange = (
  value: number | null | undefined,
  decimals: number = 2
): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0.00%';
  }

  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
};

