import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { BarChartData } from '../../utils/types';
import {
  formatCurrencyCompact,
  formatPercentageChange,
  getCurrencySymbol,
} from '../../../../utils';
import { useBaseBarChartStyles } from './BaseBarCharts.styles';

export interface BaseBarChartProps {
  title: string;
  data: BarChartData;
  color?: string;
  currencyCode?: string;
  yAxisDecimals?: number;
  showHeaderValues?: boolean; // Show value and percentage change in header (default: false)
}

const BaseBarCharts = ({
  title,
  data,
  color = themeColors.lightBlue,
  currencyCode,
  yAxisDecimals = 0,
  showHeaderValues = false,
}: BaseBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseBarChartStyles();
  const { currentValue, valueChange, chartData } = data;

  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  // Calculate dynamic Y-axis range based on data
  const values = chartData.map((d) => d.value ?? d.revenue ?? 0);
  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 1000;

  // Add 10% padding above and below the data range
  const range = maxValue - minValue;
  const padding =
    range > 0 ? range * 0.1 : Math.max(Math.abs(minValue), maxValue) * 0.1;
  // Allow negative values - don't force minimum to 0
  const yAxisMin = minValue - padding;
  const yAxisMax = maxValue + padding;

  // Determine the best unit for Y-axis labels based on data range
  const determineUnit = (value: number): { divisor: number; unit: string } => {
    const absValue = Math.abs(value);
    if (absValue >= 1000000000000) {
      return { divisor: 1000000000000, unit: 'T' }; // Trillions
    } else if (absValue >= 1000000000) {
      return { divisor: 1000000000, unit: 'B' }; // Billions
    } else if (absValue >= 1000000) {
      return { divisor: 1000000, unit: 'M' }; // Millions
    } else if (absValue >= 1000) {
      return { divisor: 1000, unit: 'K' }; // Thousands
    }
    return { divisor: 1, unit: '' }; // No unit
  };

  // Use the maximum value to determine the unit for all labels
  const { divisor, unit } = determineUnit(yAxisMax);
  const symbol = currencyCode === '' ? '' : getCurrencySymbol(currencyCode);

  // Create Y-axis formatter that uses the determined unit
  const formatYAxisLabel = (value: number): string => {
    const scaledValue = value / divisor;
    // Format with specified decimal places
    const formatted = scaledValue.toFixed(yAxisDecimals);
    return unit ? `${symbol}${formatted}${unit}` : `${symbol}${formatted}`;
  };

  const chartOptions: AgCartesianChartOptions = {
    data: chartData.map((d) => ({
      x: d.quarter,
      y: d.value ?? d.revenue ?? 0,
    })),
    series: [
      {
        type: 'bar',
        xKey: 'x',
        yKey: 'y',
        fill: color,
        stroke: color,
        cornerRadius: 0,
        label: {
          enabled: false, // Disable labels on bars
        },
      },
    ],
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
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
        nice: true,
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
              {formatCurrencyCompact(currentValue, 1, true, true, currencyCode)}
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

export default BaseBarCharts;
