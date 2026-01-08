import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { CombinationChartData } from '../../utils/types';
import {
    formatCurrency,
    formatPercentageChange,
    getCurrencySymbol,
} from '../../../../utils';
import { useBaseCombinationChartStyles } from './BaseCombinationChart.styles';

export interface BaseCombinationChartProps {
    title: string;
    data: CombinationChartData;
    currencyCode?: string;
    showHeaderValues?: boolean;
}

const BaseCombinationChart = ({
    title,
    data,
    currencyCode,
    showHeaderValues = false,
}: BaseCombinationChartProps) => {
    const theme = useTheme();
    const styles = useBaseCombinationChartStyles();
    const { currentValue, valueChange, chartData } = data;

    const chartFontSize = parseInt(
        theme.typography.body2.fontSize?.toString() || '14',
        10
    );

    const maxBars = Math.max(...chartData.map((d) => d.barValues?.length || 0));

    // Determine unit based on magnitude of all data points (lines + bars)
    const allValues = chartData.flatMap((d) => [
        d.lineValue || 0,
        ...(d.barValues || [])
    ]).filter((v) => typeof v === 'number' && !isNaN(v));

    let yAxisMin = 0;
    let yAxisMax = 10;

    if (allValues.length > 0) {
        const minValue = Math.min(...allValues);
        const maxValue = Math.max(...allValues);

        const range = maxValue - minValue;
        const padding = range > 0 ? range * 0.1 : (Math.abs(maxValue) * 0.1 || 10);

        yAxisMin = Math.min(0, minValue - padding); // Ensure 0 is visible or below min
        yAxisMax = maxValue + padding;
    }

    const determineUnit = (value: number): { divisor: number; unit: string } => {
        const absValue = Math.abs(value);
        if (absValue >= 1_000_000_000_000) return { divisor: 1_000_000_000_000, unit: 'T' };
        if (absValue >= 1_000_000_000) return { divisor: 1_000_000_000, unit: 'B' };
        if (absValue >= 1_000_000) return { divisor: 1_000_000, unit: 'M' };
        if (absValue >= 1_000) return { divisor: 1_000, unit: 'K' };
        return { divisor: 1, unit: '' };
    };

    const { divisor, unit } = determineUnit(Math.max(Math.abs(yAxisMin), Math.abs(yAxisMax)));
    const symbol = currencyCode === '' ? '' : getCurrencySymbol(currencyCode);

    const formatWithUnit = (value: number, decimals = 2): string => {
        const scaled = value / divisor;
        return `${symbol}${scaled.toFixed(decimals)}${unit}`;
    };

    // Use locale string to force fixed decimals in tooltip
    const formatWithUnitFixed = (value: number, decimals = 4): string => {
        const scaled = value / divisor;
        const formatted = scaled.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        });
        return unit ? `${symbol}${formatted}${unit}` : `${symbol}${formatted}`;
    };


    const formatYAxisLabel = (value: number) => formatWithUnit(value, 2);

    // Transform data
    const transformedData = chartData.map((d) => {
        const obj: Record<string, string | number | null> = {
            quarter: d.quarter,
            lineValue: d.lineValue
        };
        d.barValues?.forEach((val, idx) => {
            obj[`barValue${idx}`] = val;
            obj[`barLabel${idx}`] = d.barLabels?.[idx] ?? `Series ${idx + 1}`;
        });
        return obj;
    });

    // Series Generation
    const series: any[] = [];

    // Bar Series
    const colorPalette = [
        themeColors.lightBlue, // Cash
        themeColors.green,     // Equity ?
        themeColors.warning,   // Debt ?
        themeColors.red,       // Buybacks
        themeColors.neutralFill, // Others
    ];

    // We need to know which index corresponds to which metric to assign specific colors if needed
    // For now, cycle through palette
    for (let i = 0; i < maxBars; i++) {
        // Get label from first data point that has it, to name the series
        // Assuming consistent ordering of metrics from transformer
        const sampleLabel = chartData.find(d => d.barLabels?.[i])?.barLabels?.[i] || `Series ${i + 1}`;

        series.push({
            type: 'bar',
            xKey: 'quarter',
            yKey: `barValue${i}`,
            yName: sampleLabel,
            fill: colorPalette[i % colorPalette.length],
            strokeWidth: 0,
            grouped: true, // Group bars side-by-side
            tooltip: {
                renderer: (params: any) => ({
                    title: params.datum.quarter,
                    content: `${sampleLabel}: ${formatWithUnitFixed(params.datum[`barValue${i}`])}`
                })
            }
        });
    }

    // Line Series (Free Cash Flow) overlay
    series.push({
        type: 'line',
        xKey: 'quarter',
        yKey: 'lineValue',
        yName: 'Free Cash Flow',
        stroke: themeColors.white,
        strokeWidth: 2,
        marker: {
            enabled: true,
            fill: themeColors.white,
            stroke: themeColors.white
        },
        tooltip: {
            renderer: (params: any) => ({
                title: params.datum.quarter,
                content: `Free Cash Flow: ${formatWithUnitFixed(params.datum.lineValue)}`
            })
        }
    });

    const chartOptions: AgCartesianChartOptions = {
        data: transformedData,
        series,
        background: { fill: 'transparent' },
        theme: 'ag-material-dark',
        legend: {
            enabled: true,
            position: 'bottom',
            item: {
                label: {
                    color: themeColors.textSecondary,
                    fontSize: 12
                }
            }
        },
        axes: [
            {
                type: 'category',
                position: 'bottom',
                label: {
                    color: alpha(themeColors.white, 0.7),
                    fontSize: chartFontSize,
                },
                gridLine: {
                    style: [{
                        stroke: alpha(themeColors.white, 0.1),
                        lineDash: [4, 4]
                    }]
                }
            },
            {
                type: 'number',
                position: 'left',
                label: {
                    color: alpha(themeColors.white, 0.7),
                    fontSize: chartFontSize,
                    formatter: (params: { value: number }) => formatYAxisLabel(params.value),
                },
                min: yAxisMin,
                max: yAxisMax,
                nice: true,
                gridLine: {
                    style: [{
                        stroke: alpha(themeColors.white, 0.1),
                        lineDash: [4, 4]
                    }]
                }
            },
        ],
        padding: {
            top: 10,
            right: 15,
            bottom: 10,
            left: 10,
        },
    };

    return (
        <Box sx={styles.container}>
            <Box sx={styles.header}>
                <Typography variant="h5" sx={styles.title}>
                    {title}
                </Typography>
                {showHeaderValues && (
                    <Box sx={styles.valueInfo}>
                        <Typography variant="h5" sx={styles.valueText}>
                            {formatCurrency(currentValue, 2, currencyCode)}
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={valueChange >= 0 ? styles.valueChange : styles.valueChangeNegative}
                        >
                            {formatPercentageChange(valueChange, 1)}
                            {valueChange >= 0 ? '↑' : '↓'}
                        </Typography>
                    </Box>
                )}
            </Box>
            <Box sx={styles.chartContainer}>
                <AgCharts options={chartOptions} />
            </Box>
        </Box>
    );
};

export default BaseCombinationChart;
