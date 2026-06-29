import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

/**
 * Robustly handle string dates without timezone info (assume UTC)
 * @param d - The date to format
 * @returns Date object
 */
export const getSafeDate = (d: Date | string | null | undefined): Date => {
  if (!d) return new Date();
  if (d instanceof Date) return d;
  const hasTimezone = d.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(d);
  if (hasTimezone) return new Date(d);
  // Convert 'YYYY-MM-DD HH:MM:SS' to ISO and append Z
  return new Date(`${d.replace(' ', 'T')}Z`);
};

/**
 * Formats a date according to the specified format
 * @param date - The date to format
 * @param dateFormat - The format string (default: 'MMM d, yyyy')
 * @returns Formatted date string
 */
export const formatDate = (
  date: Date | string | null | undefined,
  dateFormat = 'MMM d, yyyy'
): string => {
  if (!date) {
    return '';
  }

  const dateObj = getSafeDate(date);

  if (isNaN(dateObj.getTime())) {
    return '';
  }

  return format(dateObj, dateFormat);
};

/**
 * Formats a date range
 * @param start - The start date
 * @param end - The end date
 * @param dateFormat - The format string for each date (default: 'MMM d')
 * @param separator - The separator between dates (default: ' - ')
 * @returns Formatted date range string
 */
export const formatDateRange = (
  start: Date | string,
  end: Date | string,
  dateFormat = 'MMM d',
  separator = ' - '
): string => {
  const startFormatted = formatDate(start, dateFormat);
  const endFormatted = formatDate(end, dateFormat);

  if (!startFormatted || !endFormatted) {
    return '';
  }

  return `${startFormatted}${separator}${endFormatted}`;
};

/**
 * Formats a date as relative time (e.g., "Just now", "2 hours ago", "3 days ago")
 * @param date - The date to format
 * @returns Formatted relative time string
 */
export const formatTimeAgo = (date: Date | string | null | undefined): string => {
  if (!date) {
    return 'Just now';
  }

  const dateObj = getSafeDate(date);

  if (isNaN(dateObj.getTime())) {
    return 'Just now';
  }

  // Check if it's today
  if (isToday(dateObj)) {
    const minutesAgo = Math.floor((Date.now() - dateObj.getTime()) / 60000);
    if (minutesAgo < 1) {
      return 'Just now';
    }
    if (minutesAgo < 60) {
      return `${minutesAgo} minute${minutesAgo !== 1 ? 's' : ''} ago`;
    }
    const hoursAgo = Math.floor(minutesAgo / 60);
    return `${hoursAgo} hour${hoursAgo !== 1 ? 's' : ''} ago`;
  }

  // Check if it's yesterday
  if (isYesterday(dateObj)) {
    return 'Yesterday';
  }

  // Use date-fns formatDistanceToNow for other dates
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

/**
 * Extract the literal calendar date carried by timestamp text, e.g.
 * `2026-04-21 12:30:00.000 +0530`, `2026-04-21T09:17:31+00`.
 * For DB-offset timestamp text we use the date segment as supplied.
 * UTC ISO strings (`...Z`) are parsed normally so they display in the user's local timezone.
 */
export const parseCalendarDateFromTimestampText = (s: string): Date | null => {
  const trimmed = s.trim();
  if (/^\d{4}-\d{2}-\d{2}T.*Z$/i.test(trimmed)) return null;
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?=\s|T|$|\.|[+-])/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const date = new Date(y, mo - 1, d);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== y ||
    date.getMonth() !== mo - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
};

/**
 * Formats a date as a short date string (e.g., "Jan 15, 2024")
 * @param date - The date to format
 * @returns Formatted short date string
 */
export const formatShortDate = (date: Date | string | null | undefined): string => {
  if (!date) {
    return '';
  }
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) return '';
    return format(date, 'MMM d, yyyy');
  }
  const cal = parseCalendarDateFromTimestampText(String(date));
  if (cal) {
    return format(cal, 'MMM d, yyyy');
  }
  return formatDate(date, 'MMM d, yyyy');
};

/**
 * Formats a date as a long date string (e.g., "January 15, 2024")
 * @param date - The date to format
 * @returns Formatted long date string
 */
export const formatLongDate = (date: Date | string | null | undefined): string => {
  return formatDate(date, 'MMMM d, yyyy');
};
