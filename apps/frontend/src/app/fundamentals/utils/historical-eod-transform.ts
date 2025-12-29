import { HistoricalEodRecord } from '../../../api/insights/insights';
import { PriceChartData, PriceChartDataPoint } from './types';
import { FilterPeriod } from './period-mapping';

/**
 * Transforms historical EOD data into Quarterly/Annual PriceChartData.
 * Aggregates daily data points to the end of the selected period (Quarter/Year).
 */
export const transformHistoricalEodToFundamentalChart = (
    eodData: HistoricalEodRecord[] | undefined,
    selectedPeriod: FilterPeriod
): PriceChartData | null => {
    if (!eodData || eodData.length === 0) {
        return null;
    }

    // Sort by date ascending
    const sortedData = [...eodData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Latest available price/data for the header
    const latestRecord = sortedData[sortedData.length - 1];
    const currentPrice = typeof latestRecord.close === 'number' ? latestRecord.close : parseFloat(String(latestRecord.close));
    // Use changePercent from API if available, else calculate from previous day
    const priceChange = latestRecord.changePercent ?? 0;

    let chartData: PriceChartDataPoint[] = [];

    if (selectedPeriod === 'Quarterly' || selectedPeriod === 'Quarterly (TTM)') {
        // Group by Quarter (YYYY-Q#) and take the last record of each quarter
        const groups = new Map<string, HistoricalEodRecord>();

        sortedData.forEach(record => {
            const date = new Date(record.date);
            const year = date.getFullYear();
            const month = date.getMonth(); // 0-11
            const quarter = Math.floor(month / 3) + 1;
            const key = `${year}-Q${quarter}`;

            // Always overwrite to ensure we get the latest date for that quarter
            groups.set(key, record);
        });

        chartData = Array.from(groups.entries()).map(([quarter, record]) => ({
            month: quarter,
            price: typeof record.close === 'number' ? record.close : parseFloat(String(record.close))
        }));

    } else if (selectedPeriod === 'Annually') {
        // Group by Year (YYYY) and take the last record of each year
        const groups = new Map<string, HistoricalEodRecord>();

        sortedData.forEach(record => {
            const date = new Date(record.date);
            const year = date.getFullYear().toString();

            // Always overwrite to ensure we get the latest date for that year
            groups.set(year, record);
        });

        chartData = Array.from(groups.entries()).map(([year, record]) => ({
            month: year,
            price: typeof record.close === 'number' ? record.close : parseFloat(String(record.close))
        }));
    }

    // Ensure chronological order
    // Ensure chronological order with robust parsing
    chartData.sort((a, b) => {
        const parse = (label: string) => {
            const q = label.match(/(\d{4})-Q(\d+)/);
            if (q) return { year: parseInt(q[1], 10), quarter: parseInt(q[2], 10) };
            const y = label.match(/^(\d{4})$/);
            if (y) return { year: parseInt(y[1], 10), quarter: 0 };
            return { year: 0, quarter: 0 };
        };

        const pa = parse(a.month);
        const pb = parse(b.month);

        if (pa.year !== pb.year) return pa.year - pb.year;
        return pa.quarter - pb.quarter;
    });

    return {
        currentPrice,
        priceChange,
        chartData
    };
};
