import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import {
  StackedBarChartData,
  StackedBarChartDataPoint,
} from '../../utils/types';
import { getCurrencySymbol } from '../../../../utils';
import { useBaseStackedBarChartStyles } from './BaseStackedBarChart.styles';

export interface BaseStackedBarChartProps {
  title: string;
  data: StackedBarChartData;
  cashColor?: string;
  debtColor?: string;
  currencyCode?: string;
}

const BaseStackedBarChart = ({
  title,
  data,
  cashColor = themeColors.green,
  debtColor = themeColors.white,
  currencyCode,
}: BaseStackedBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseStackedBarChartStyles();
  const { chartData } = data;

  // Dynamic Y range
  const allValues = chartData
    .flatMap((d) => [d.cash, d.debt])
    .filter((v) => typeof v === 'number' && !isNaN(v));

  let yMin = 0;
  let yMax = 10;

  if (allValues.length > 0) {
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    const range = maxVal - minVal;
    const padding =
      range > 0
        ? range * 0.1
        : Math.max(Math.abs(minVal), Math.abs(maxVal)) * 0.1 || 10;
    yMin = minVal - padding;
    yMax = maxVal + padding;
  }

  // Unit formatter (K/M/B/T)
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
    Math.max(Math.abs(yMin), Math.abs(yMax))
  );
  const symbol = currencyCode === '' ? '' : getCurrencySymbol(currencyCode);

  const formatWithUnit = (value: number, decimals = 2): string => {
    const scaled = value / divisor;
    const formatted = scaled.toFixed(decimals);
    return unit ? `${symbol}${formatted}${unit}` : `${symbol}${formatted}`;
  };

  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'cash',
        yName: 'Total Cash',
        stacked: true,
        fill: cashColor,
        stroke: cashColor,
        cornerRadius: 0,
        tooltip: {
          renderer: (params: { datum: StackedBarChartDataPoint }) => ({
            title: params.datum.month,
            content: `Total Cash: ${formatWithUnit(params.datum.cash, 2)}`,
          }),
        },
      },
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'debt',
        yName: 'Debt',
        stacked: true,
        fill: debtColor,
        stroke: debtColor,
        cornerRadius: 0,
        tooltip: {
          renderer: (params: { datum: StackedBarChartDataPoint }) => ({
            title: params.datum.month,
            content: `Debt: ${formatWithUnit(params.datum.debt, 2)}`,
          }),
        },
      },
    ],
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
            return formatWithUnit(params.value, 2);
          },
        },
        min: yMin,
        max: yMax,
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
      bottom: 8,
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
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
      <Box sx={styles.legend}>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorCash(cashColor)} />
          <Typography variant="body2" sx={styles.legendText}>
            Total Cash
          </Typography>
        </Box>
        <Typography variant="body2" sx={styles.legendSeparator}>
          /
        </Typography>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorDebt(debtColor)} />
          <Typography variant="body2" sx={styles.legendTextDebt}>
            Debt
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BaseStackedBarChart;
