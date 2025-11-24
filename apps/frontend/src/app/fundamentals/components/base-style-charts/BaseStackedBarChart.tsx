import { Box, Typography, alpha } from '@mui/material';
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
  const styles = useBaseStackedBarChartStyles();
  const { chartData } = data;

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
        <Typography sx={styles.title}>{title}</Typography>
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
      <Box sx={styles.legend}>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorCash(cashColor)} />
          <Typography sx={styles.legendText}>Total Cash</Typography>
        </Box>
        <Typography sx={styles.legendSeparator}>/</Typography>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorDebt(debtColor)} />
          <Typography sx={styles.legendTextDebt}>Debt</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BaseStackedBarChart;
