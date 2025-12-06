import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { StackedBarChartData } from '../../utils/types';
import { useBaseStackedBarChartStyles } from './BaseStackedBarChart.styles';

export interface BaseStackedBarChartProps {
  title: string;
  data: StackedBarChartData;
  cashColor?: string;
  debtColor?: string;
}

const BaseStackedBarChart = ({
  title,
  data,
  cashColor = themeColors.green,
  debtColor = themeColors.white,
}: BaseStackedBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseStackedBarChartStyles();
  const { chartData } = data;
  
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
            return `$${params.value}`;
          },
        },
        min: 0,
        max: 1000,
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
