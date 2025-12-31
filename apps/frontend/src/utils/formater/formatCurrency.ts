/**
 * Gets the currency symbol for a given currency code
 * @param currencyCode - The ISO currency code (e.g., 'USD', 'HKD', 'KRW')
 * @returns The currency symbol (e.g., '$', '₩')
 */
export const getCurrencySymbol = (currencyCode?: string): string => {
  if (!currencyCode || currencyCode === 'USD') return '$';

  try {
    return (0).toLocaleString('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).replace(/\d/g, '').trim();
  } catch (e) {
    return '$'; // Fallback to dollar
  }
};

/**
 * Formats a number as currency with appropriate sign and commas
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @param currencyCode - Optional currency code (default: 'USD')
 * @returns Formatted currency string
 */
export const formatCurrency = (
  value: number | string | null | undefined,
  decimals = 2,
  currencyCode?: string
): string => {
  const symbol = getCurrencySymbol(currencyCode);

  if (value === null || value === undefined) {
    return `${symbol}0.00`;
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return `${symbol}0.00`;
  }

  if (numValue === 0) {
    return `${symbol}0.00`;
  }

  const formatted = numValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${symbol}${formatted}`;
};

/**
 * Formats a number as compact currency
 * @param value - The number to format
 * @param decimals - Number of decimal places for compact format (default: 1)
 * @param useSpaces - Whether to add spaces between number and unit (default: false)
 * @param useCapitalUnits - Whether to use capital letters for units (default: false)
 * @param currencyCode - Optional currency code (default: 'USD')
 * @returns Formatted compact currency string
 */
export const formatCurrencyCompact = (
  value: number | string | null | undefined,
  decimals = 1,
  useSpaces = false,
  useCapitalUnits = false,
  currencyCode?: string
): string => {
  const symbol = getCurrencySymbol(currencyCode);
  const space = useSpaces ? ' ' : '';

  if (value === null || value === undefined || value === 0) {
    return useSpaces ? `${symbol}0 B` : `${symbol}0`;
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return useSpaces ? `${symbol}0 B` : `${symbol}0`;
  }

  const absValue = Math.abs(numValue);
  const sign = numValue < 0 ? '-' : '';

  if (absValue >= 1000000000000) {
    const trillions = absValue / 1000000000000;
    const unit = useCapitalUnits ? 'T' : 'T';
    return `${sign}${symbol}${trillions.toFixed(decimals)}${space}${unit}`;
  } else if (absValue >= 1000000000) {
    const billions = absValue / 1000000000;
    const unit = useCapitalUnits ? 'B' : 'B';
    return `${sign}${symbol}${billions.toFixed(decimals)}${space}${unit}`;
  } else if (absValue >= 1000000) {
    const millions = absValue / 1000000;
    const unit = useCapitalUnits ? 'M' : 'M';
    return `${sign}${symbol}${millions.toFixed(decimals)}${space}${unit}`;
  } else if (absValue >= 1000) {
    const thousands = absValue / 1000;
    const unit = useCapitalUnits ? 'K' : 'k';
    return `${sign}${symbol}${thousands.toFixed(decimals)}${space}${unit}`;
  }
  return `${sign}${symbol}${absValue.toFixed(decimals)}`;
};

/**
 * Formats a number as currency with billion suffix (e.g., $1.2b)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @param currencyCode - Optional currency code (default: 'USD')
 * @returns Formatted currency string with 'b' suffix
 */
export const formatCurrencyBillion = (
  value: number | string | null | undefined,
  decimals = 2,
  currencyCode?: string
): string => {
  const symbol = getCurrencySymbol(currencyCode);
  if (value === null || value === undefined) {
    return `${symbol}0.00b`;
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return `${symbol}0.00b`;
  }
  return `${symbol}${numValue.toFixed(decimals)}b`;
};

/**
 * Formats a number as currency with trillion suffix (e.g., $1.2T)
 * @param value - The number to format (value is already in trillions, e.g., 1.2 for $1.2T)
 * @param decimals - Number of decimal places (default: 2)
 * @param currencyCode - Optional currency code (default: 'USD')
 * @returns Formatted currency string with 'T' suffix
 */
export const formatCurrencyTrillion = (
  value: number | string | null | undefined,
  decimals = 2,
  currencyCode?: string
): string => {
  const symbol = getCurrencySymbol(currencyCode);
  if (value === null || value === undefined) {
    return `${symbol}0.00T`;
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return `${symbol}0.00T`;
  }
  return `${symbol}${numValue.toFixed(decimals)}T`;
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

