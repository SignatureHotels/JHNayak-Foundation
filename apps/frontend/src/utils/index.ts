/**
 * Shared formatting utilities for the application
 * These utilities provide consistent formatting across all components
 */

// Currency/Amount formatting
export {
  formatCurrency,
  formatCurrencyCompact,
  formatCurrencyBillion,
  formatCurrencyTrillion,
  formatAmount,
  getCurrencySymbol,
} from './formater/formatCurrency';

// Percentage formatting
export {
  formatPercentage,
  formatPercentageFromDecimal,
  formatPercentageChange,
} from './formater/formatPercentage';

// Date formatting
export {
  formatDate,
  formatDateRange,
  formatTimeAgo,
  formatShortDate,
  formatLongDate,
  getSafeDate,
  parseCalendarDateFromTimestampText,
} from './formater/formatDate';

// Time formatting
export { formatTime, formatTimeLong } from './formater/formatTime';

// Number formatting
export { formatNumber, formatNumberSafe } from './formater/formatNumber';

// Calculations
export {
  calculateIntradayChange,
  calculateEodSessionChange,
  calculateLive1MinSessionChange,
  resolveFmpSessionPrice,
  resolveDayChangePctWithYfinanceFallback,
  resolveDayChangeValueWithYfinanceFallback,
  hasFreshIntradayPrice,
  getPriceDisplayDecimals,
  getPercentDisplayDecimals,
  resolvePriceWithYfinanceFallback,
  resolveStockPriceDisplay,
} from './calculations/priceCalculations';
