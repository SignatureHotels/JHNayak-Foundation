/**
 * Formats a number as currency with dollar sign and commas
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string (e.g., "$1,234.56")
 */
export const formatCurrency = (
  value: number | string | null | undefined,
  decimals = 2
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
 * Formats a number as compact currency (e.g., $1.2k, $3.4M, $1.5T)
 * @param value - The number to format (can be a number or string)
 * @param decimals - Number of decimal places for compact format (default: 1)
 * @returns Formatted compact currency string
 */
export const formatCurrencyCompact = (
  value: number | string | null | undefined,
  decimals = 1
): string => {
  if (value === null || value === undefined) {
    return '$0';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return '$0';
  }

  if (numValue >= 1000000000000) {
    return `$${(numValue / 1000000000000).toFixed(decimals)}T`;
  } else if (numValue >= 1000000) {
    return `$${(numValue / 1000000).toFixed(decimals)}M`;
  } else if (numValue >= 1000) {
    return `$${(numValue / 1000).toFixed(decimals)}k`;
  }
  return `$${numValue.toFixed(decimals)}`;
};

/**
 * Formats a number as currency with billion suffix (e.g., $1.2b)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string with 'b' suffix
 */
export const formatCurrencyBillion = (
  value: number | string | null | undefined,
  decimals = 2
): string => {
  if (value === null || value === undefined) {
    return '$0.00b';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return '$0.00b';
  }
  return `$${numValue.toFixed(decimals)}b`;
};

/**
 * Formats a number as currency with trillion suffix (e.g., $1.2T)
 * @param value - The number to format (value is already in trillions, e.g., 1.2 for $1.2T)
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string with 'T' suffix
 */
export const formatCurrencyTrillion = (
  value: number | string | null | undefined,
  decimals = 2
): string => {
  if (value === null || value === undefined) {
    return '$0.00T';
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return '$0.00T';
  }
  return `$${numValue.toFixed(decimals)}T`;
};

/**
 * Formats a number as a plain amount (without currency symbol)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted amount string with commas (e.g., "1,234.56")
 */
export const formatAmount = (
  value: number | string | null | undefined,
  decimals = 2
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

