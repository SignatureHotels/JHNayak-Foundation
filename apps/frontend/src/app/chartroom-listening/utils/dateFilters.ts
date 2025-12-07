/**
 * Calculates start and end dates based on time filter
 * Calculates backwards from the current moment (NOW)
 * @param filter - Time filter string ('today', 'last-week', 'last-month', etc.)
 * @param referenceDate - Optional reference date (defaults to NOW). Use this to capture exact moment filter was selected
 * @returns Object with startDate and endDate as ISO strings
 */
export const getTimeRange = (
  filter: string,
  referenceDate?: Date
): { startDate: string; endDate: string } => {
  // Capture the exact current moment (NOW) or use provided reference date
  const now = referenceDate || new Date();
  
  // End date is the current moment (end of today)
  const endDate = new Date(now);
  endDate.setHours(23, 59, 59, 999);
  endDate.setMilliseconds(999);

  // Start date - calculate backwards from NOW
  const startDate = new Date(now);

  switch (filter) {
    case 'today': {
      // Today: Start of today to end of today
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    case 'last-week': {
      // Last 7 days including today: Go back 6 days from NOW (7 days total)
      startDate.setDate(now.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    case 'last-month': {
      // Last 30 days: Go back 30 days from NOW (more consistent than calendar months)
      startDate.setDate(now.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    case 'last-3-months': {
      // Last 90 days: Go back 90 days from NOW
      startDate.setDate(now.getDate() - 90);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    case 'last-6-months': {
      // Last 180 days: Go back 180 days from NOW
      startDate.setDate(now.getDate() - 180);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    default: {
      // Default to last week (7 days including today)
      startDate.setDate(now.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
  }

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

