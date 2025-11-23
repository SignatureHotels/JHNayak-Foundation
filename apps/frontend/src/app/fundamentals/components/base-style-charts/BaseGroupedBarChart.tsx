import { Box, Typography, useTheme, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { GroupedBarChartData } from '../../utils/types';
import { formatCurrency, formatPercentageChange } from '../../../../utils';

const useBaseGroupedBarChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box',
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0),
      ...commonStyles.paddingBottom(0.5),
      flexShrink: 0,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    valueInfo: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mr(4), // Add right margin to make room for expand icon
    },
    valueText: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    valueChange: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.25,
    },
    valueChangeNegative: {
      color: themeColors.red,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.25,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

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
  const styles = useBaseGroupedBarChartStyles();
  const { currentValue, valueChange, chartData } = data;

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
      fontSize: 12,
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
          fontSize: 12,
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
          fontSize: 12,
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
        <Typography sx={styles.title}>{title}</Typography>
        <Box sx={styles.valueInfo}>
          <Typography sx={styles.valueText}>
            {formatCurrency(currentValue, 2)}
          </Typography>
          <Typography
            sx={
              valueChange >= 0 ? styles.valueChange : styles.valueChangeNegative
            }
          >
            {formatPercentageChange(valueChange, 1)}{valueChange >= 0 ? '↑' : '↓'}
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
