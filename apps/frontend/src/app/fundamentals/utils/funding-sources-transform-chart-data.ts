import { StocksFundingSourcesAnalysis } from '@ef-workspace/shared-utility';
import { FilterPeriod } from './period-mapping';
import { CombinationChartData, CombinationChartDataPoint } from './types';

export const transformFundingSourcesChartData = (
    data: StocksFundingSourcesAnalysis[],
    selectedPeriod: FilterPeriod
): CombinationChartData => {
    // Filter by period type
    const periodTypeMap: Record<FilterPeriod, string> = {
        Quarterly: 'Quarterly',
        Annually: 'Annual',
        'Quarterly (TTM)': 'TTM', // Add TTM support if needed, though usually not for this chart
    };

    const filteredData = data.filter(
        (item) => item.period_type === periodTypeMap[selectedPeriod]
    );

    // Group by period (captured_date)
    const groupedData: Record<
        string,
        {
            lineValue: number | null;
            barData: Record<string, number>;
            date: string;
            periodLabel: string;
        }
    > = {};

    filteredData.forEach((item) => {
        // Use period_label as the primary grouping key because captured_date might be the scrape date (identical for all rows)
        const key = item.period_label || item.captured_date;
        if (!key) return;

        if (!groupedData[key]) {
            groupedData[key] = {
                lineValue: null,
                barData: {},
                date: item.captured_date || '',
                periodLabel: item.period_label || '',
            };
        }

        const price = typeof item.price === 'number' ? item.price : parseFloat(String(item.price));

        if (item.metric_type === 'Free Cash Flow') {
            groupedData[key].lineValue = price;
        } else {
            if (item.metric_type) {
                groupedData[key].barData[item.metric_type] = price;
            }
        }
    });

    // Convert to array and sort by date
    // Convert to array and sort by date/period using periodLabel
    const sortedKeys = Object.keys(groupedData).sort((a, b) => {
        const itemA = groupedData[a];
        const itemB = groupedData[b];

        // Ensure we are comparing period labels
        const labelA = itemA.periodLabel;
        const labelB = itemB.periodLabel;

        // Try to parse YYYY-QX
        if (labelA.includes('-Q') && labelB.includes('-Q')) {
            const [yA, qA] = labelA.split('-Q');
            const [yB, qB] = labelB.split('-Q');
            const diffYear = parseInt(yA) - parseInt(yB);
            if (diffYear !== 0) return diffYear;
            return parseInt(qA) - parseInt(qB);
        }

        // Try to parse YYYY (Annual)
        if (!isNaN(parseInt(labelA)) && !isNaN(parseInt(labelB)) && labelA.length === 4 && labelB.length === 4) {
            return parseInt(labelA) - parseInt(labelB);
        }

        // Fallback to captured_date if periodLabel parsing fails or is mixed
        return new Date(itemA.date).getTime() - new Date(itemB.date).getTime();
    });

    // Define metric order for bars (consistent colors/ordering)
    // Based on user screenshot and common financial data
    const metricOrder = [
        'Cash at Period End',
        'Net Debt Change',
        'Equity Issued',
        'Stock Buybacks',
        'Net Equity Change',
    ];

    // Collect all unique metrics encountered to ensure consistent series alignment
    const allMetricsSet = new Set<string>();
    sortedKeys.forEach(key => {
        Object.keys(groupedData[key].barData).forEach(m => allMetricsSet.add(m));
    });

    // Create a master list of metrics: Defined order first, then others sorted alphabetically
    const otherMetrics = Array.from(allMetricsSet).filter(m => !metricOrder.includes(m)).sort();
    const masterMetricList = [...metricOrder.filter(m => allMetricsSet.has(m)), ...otherMetrics];

    const chartData: CombinationChartDataPoint[] = sortedKeys.map((key) => {
        const group = groupedData[key];
        const barValues: number[] = [];
        const barLabels: string[] = [];

        masterMetricList.forEach(metric => {
            const val = group.barData[metric];
            // Use 0 for missing values to ensure the series index matches the master list
            barValues.push(val !== undefined ? val : 0);
            barLabels.push(metric);
        });

        return {
            quarter: group.periodLabel, // Use periodLabel directly
            lineValue: group.lineValue,
            barValues,
            barLabels,
        };
    });

    // Calculate current value and change (based on FCF line, or total bar value? or simply latest FCF?)
    // Usually this is the headline number. Let's use FCF.
    const latestData = chartData[chartData.length - 1];
    const previousData = chartData[chartData.length - 2];

    const currentValue = latestData?.lineValue || 0;
    const previousValue = previousData?.lineValue || 0;
    const valueChange = previousValue !== 0 ? ((currentValue - previousValue) / Math.abs(previousValue)) * 100 : 0;

    // Generate "years" map for 1Y/3Y/5Y/10Y filtering if needed
    // For now, simpler implementation: filtering works by filtering the `chartData` array in the component or utility.
    // The existing pattern uses a pre-calculated `years` object.

    const years: Record<number, CombinationChartDataPoint[]> = {};
    [1, 3, 5, 10].forEach((year) => {
        // Logic to slice data for N years
        // Assuming sorted data. roughly 4 quarters per year.
        const multiplier = selectedPeriod === 'Quarterly' ? 4 : 1;
        const count = year * multiplier;
        years[year] = chartData.slice(-count);
    });

    return {
        currentValue,
        valueChange,
        chartData,
        years
    };
};
