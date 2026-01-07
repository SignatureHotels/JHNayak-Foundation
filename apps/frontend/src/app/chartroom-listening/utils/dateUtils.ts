
import { format } from 'date-fns';

/**
 * Generates an array of date strings (yyyy-MM-dd) between start and end dates (inclusive).
 * Safely handles invalid dates and limits the range to 366 days to prevent performance issues.
 */
export const generateDateArray = (start: Date | string | null, end: Date | string | null): string[] => {
    if (!start || !end) return [];

    const dateArray: string[] = [];
    const currentDate = new Date(start);
    const stopDate = new Date(end);

    // Validate dates
    if (isNaN(currentDate.getTime()) || isNaN(stopDate.getTime())) {
        return [];
    }

    let safetyCounter = 0;
    // Use <= to include the end date
    while (currentDate <= stopDate && safetyCounter < 366) {
        dateArray.push(format(currentDate, 'yyyy-MM-dd'));
        currentDate.setDate(currentDate.getDate() + 1);
        safetyCounter++;
    }

    return dateArray;
};
