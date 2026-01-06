import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { GroupedBarChartData } from '../../utils/types';
import {
  formatCurrency,
  formatPercentageChange,
  getCurrencySymbol,
} from '../../../../utils';
import { useBaseGroupedBarChartStyles } from './BaseGroupedBarChart.styles';

export interface BaseGroupedBarChartProps {
  title: string;
  data: GroupedBarChartData;
  color?: string;
  currencyCode?: string;
  showHeaderValues?: boolean; // Show value and percentage change in header (default: false)
  seriesColorMap?: Record<string, string>;
}

const BaseGroupedBarChart = ({
  title,
  data,
  color = themeColors.lightBlue,
  currencyCode,
  showHeaderValues = false,
  seriesColorMap,
}: BaseGroupedBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseGroupedBarChartStyles();
  const { currentValue, valueChange, chartData } = data;

  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  const maxBars = Math.max(...chartData.map((d) => d.values?.length));

  // Calculate dynamic Y-axis range based on all values (including negative)
  const allValues = chartData
    .flatMap((d) => d.values)
    .filter(
      (v) => typeof v === 'number' && !isNaN(v) && v !== null && v !== undefined
    );

  let yAxisMin = -10;
  let yAxisMax = 10;

  if (allValues?.length > 0) {
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);

    // Add 10% padding above and below the data range
    const range = maxValue - minValue;
    const padding =
      range > 0
        ? range * 0.1
        : Math.max(Math.abs(minValue), Math.abs(maxValue)) * 0.1 || 10;

    // Ensure Y-axis starts at 0 for positive values, but allow negative values if present
    yAxisMin = minValue >= 0 ? 0 : minValue - padding;
    yAxisMax = maxValue + padding;
  }

  // Determine compact unit (K/M/B/T) and format with 2 decimals
  const determineUnit = (value: number): { divisor: number; unit: string } => {
    const absValue = Math.abs(value);
    if (absValue >= 1_000_000_000_000)
      return { divisor: 1_000_000_000_000, unit: 'T' };
    if (absValue >= 1_000_000_000) return { divisor: 1_000_000_000, unit: 'B' };
    if (absValue >= 1_000_000) return { divisor: 1_000_000, unit: 'M' };
    if (absValue >= 1_000) return { divisor: 1_000, unit: 'K' };
    return { divisor: 1, unit: '' };
  };

  const { divisor, unit } = determineUnit(
    Math.max(Math.abs(yAxisMin), Math.abs(yAxisMax))
  );
  const symbol = currencyCode === '' ? '' : getCurrencySymbol(currencyCode);

  const formatWithUnit = (value: number, decimals = 3): string => {
    const scaled = value / divisor;
    const formatted = scaled.toFixed(decimals);
    return unit ? `${symbol}${formatted}${unit}` : `${symbol}${formatted}`;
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

  // Y-axis: show 2 decimals with compact unit
  const formatYAxisLabel = (value: number): string => formatWithUnit(value, 2);

  // Transform data for grouped bars
  const transformedData = chartData.map((d) => {
    const obj: Record<string, string | number> = { quarter: d.quarter };
    d.values?.forEach((val, idx) => {
      obj[`value${idx}`] = val;
      obj[`label${idx}`] = d.labels?.[idx] ?? '';
    });
    return obj;
  });

  // Resolve yName for each series (use first non-empty label if available)
  const seriesNames = Array.from({ length: maxBars }).map((_, idx) => {
    const labelFromData =
      chartData.find((d) => d.labels?.[idx])?.labels?.[idx] ?? '';
    return labelFromData || `Series ${idx + 1}`;
  });

  // Create multiple series for grouped bars
  const colorPalette = [
    themeColors.lightBlue,
    themeColors.green,
    themeColors.warning,
    themeColors.red,
    themeColors.neutralFill,
  ];

  const series = Array.from({ length: maxBars }).map((_, idx) => {
    const seriesName = seriesNames[idx];
    const seriesColor =
      seriesColorMap?.[seriesName] ||
      seriesColorMap?.[seriesName.toLowerCase()] ||
      colorPalette[idx % colorPalette.length];
    return {
      type: 'bar' as const,
      xKey: 'quarter',
      yKey: `value${idx}`,
      yName: seriesNames[idx],
      fill: seriesColor,
      stroke: seriesColor,
      cornerRadius: 0,
      label: {
        enabled: false, // disable on-bar labels to avoid overlap
      },
      tooltip: {
        enabled: true,
        renderer: (params: { datum: Record<string, unknown> }) => {
          const value = params.datum[`value${idx}`] as number;
          const label = params.datum[`label${idx}`] as string;
          return {
            title: params.datum.quarter as string,
            content: `${label ? `${label}: ` : ''}${formatWithUnitFixed(
              value,
              4
            )}`,
          };
        },
      },
    };
  });

  const chartOptions: AgCartesianChartOptions = {
    data: transformedData,
    series,
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
    legend: {
      enabled: false,
    },
    axes: [
      {
        type: 'category',
        position: 'bottom',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: chartFontSize,
        },
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        position: 'left',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: chartFontSize,
          formatter: (params: { value: number }) => {
            return formatYAxisLabel(params.value);
          },
        },
        min: yAxisMin,
        max: yAxisMax,
        nice: true, // Let AG Charts calculate nice round numbers
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
              lineDash: [4, 4],
            },
          ],
        },
      },
    ],
    padding: {
      top: 8,
      right: 8,
      bottom: 5,
      left: 5,
    },
    animation: {
      duration: 1000,
      enabled: true,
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
              sx={
                valueChange >= 0
                  ? styles.valueChange
                  : styles.valueChangeNegative
              }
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

export default BaseGroupedBarChart;
