import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { BarChartData } from '../../utils/types';
import { formatCurrency, formatPercentageChange } from '../../../../utils';
import { useBaseBarChartStyles } from './BaseBarCharts.styles';

export interface BaseBarChartProps {
  title: string;
  data: BarChartData;
  color?: string;
}

const BaseBarCharts = ({
  title,
  data,
  color = themeColors.lightBlue,
}: BaseBarChartProps) => {
  const theme = useTheme();
  const styles = useBaseBarChartStyles();
  const { currentValue, valueChange, chartData } = data;
  
  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  const chartOptions: AgCartesianChartOptions = {
    data: chartData.map((d) => ({ x: d.quarter, y: d.revenue })),
    series: [
      {
        type: 'bar',
        xKey: 'x',
        yKey: 'y',
        fill: color,
        stroke: color,
        cornerRadius: 0,
        label: {
          enabled: true,
          formatter: (params: { datum: { x: string; y: number } }) => {
            const dataPoint = chartData.find(
              (d) => d.quarter === params.datum.x
            );
            return dataPoint?.label || `${params.datum.y}`;
          },
          color: alpha(themeColors.white, 0.9),
          fontSize: chartFontSize,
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

export default BaseBarCharts;
