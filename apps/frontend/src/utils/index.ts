/**
 * Shared formatting utilities for the application
 * These utilities provide consistent formatting across all components
 */

// Currency/Amount formatting
export {
  formatCurrency,
  formatCurrencyCompact,
  formatCurrencyBillion,
  formatAmount,
} from './formatCurrency';

// Percentage formatting
export {
  formatPercentage,
  formatPercentageFromDecimal,
  formatPercentageChange,
} from './formatPercentage';

// Date formatting
export {
  formatDate,
  formatDateRange,
  formatTimeAgo,
  formatShortDate,
  formatLongDate,
} from './formatDate';

// Time formatting
export { formatTime, formatTimeLong } from './formatTime';

// Number formatting
export { formatNumber, formatNumberSafe } from './formatNumber';

