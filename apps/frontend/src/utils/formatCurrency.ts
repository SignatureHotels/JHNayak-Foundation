/**
 * Formats a number as currency with dollar sign and commas
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string (e.g., "$1,234.56")
 */
export const formatCurrency = (
  value: number | string | null | undefined,
  decimals: number = 2
): string => {
  if (value === null || value === undefined) {
    return '$0.00';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return '$0.00';
  }

  if (numValue === 0) {
    return '$0.00';
  }

  return `$${numValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

/**
 * Formats a number as compact currency (e.g., $1.2k, $3.4M)
 * @param value - The number to format
 * @param decimals - Number of decimal places for compact format (default: 1)
 * @returns Formatted compact currency string
 */
export const formatCurrencyCompact = (
  value: number | null | undefined,
  decimals: number = 1
): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0';
  }

  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(decimals)}M`;
  } else if (value >= 1000) {
    return `$${(value / 1000).toFixed(decimals)}k`;
  }
  return `$${value.toFixed(decimals)}`;
};

/**
 * Formats a number as currency with billion suffix (e.g., $1.2b)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string with 'b' suffix
 */
export const formatCurrencyBillion = (
  value: number | null | undefined,
  decimals: number = 2
): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0.00b';
  }
  return `$${value.toFixed(decimals)}b`;
};

/**
 * Formats a number as a plain amount (without currency symbol)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted amount string with commas (e.g., "1,234.56")
 */
export const formatAmount = (
  value: number | string | null | undefined,
  decimals: number = 2
): string => {
  if (value === null || value === undefined) {
    return '0.00';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return '0.00';
  }

  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

