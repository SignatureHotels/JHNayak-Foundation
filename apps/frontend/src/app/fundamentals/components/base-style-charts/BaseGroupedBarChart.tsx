import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { GroupedBarChartData } from '../../utils/types';
import { formatCurrency, formatPercentageChange } from '../../../../utils';
import { useBaseGroupedBarChartStyles } from './BaseGroupedBarChart.styles';

export interface BaseGroupedBarChartProps {
  title: string;
  data: GroupedBarChartData;
  color?: string;
}

const BaseGroupedBarChart = ({
  title,
  data,
  color = themeColors.lightBlue,
}: BaseGroupedBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseGroupedBarChartStyles();
  const { currentValue, valueChange, chartData } = data;
  
  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  const maxBars = Math.max(...chartData.map((d) => d.values.length));

  // Transform data for grouped bars
  const transformedData = chartData.map((d) => {
    const obj: Record<string, string | number> = { quarter: d.quarter };
    d.values.forEach((val, idx) => {
      obj[`value${idx}`] = val;
    });
    return obj;
  });

  // Create multiple series for grouped bars
  const series = Array.from({ length: maxBars }).map((_, idx) => ({
    type: 'bar' as const,
    xKey: 'quarter',
    yKey: `value${idx}`,
    fill: color,
    stroke: color,
    cornerRadius: 0,
    label: {
      enabled: true,
      formatter: (params: { datum: Record<string, string | number> }) => {
        const quarter = params.datum.quarter as string;
        const dataPoint = chartData.find((d) => d.quarter === quarter);
        const label = dataPoint?.labels?.[idx];
        const value = params.datum[`value${idx}`] as number;
        return label || `${value}`;
      },
      color: alpha(themeColors.white, 0.9),
      fontSize: chartFontSize,
    },
  }));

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
            return `$${params.value}B`;
          },
        },
        min: 0,
        max: 80,
        nice: false,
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
      top: 5,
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
        <Box sx={styles.valueInfo}>
          <Typography variant="h5" sx={styles.valueText}>
            {formatCurrency(currentValue, 2)}
          </Typography>
          <Typography
            variant="body2"
            sx={
              valueChange >= 0 ? styles.valueChange : styles.valueChangeNegative
            }
          >
            {formatPercentageChange(valueChange, 1)}
            {valueChange >= 0 ? '↑' : '↓'}
          </Typography>
        </Box>
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
    </Box>
  );
};

export default BaseGroupedBarChart;
