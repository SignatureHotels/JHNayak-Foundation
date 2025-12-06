import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { PriceChartData } from '../../utils/types';
import { formatCurrency, formatPercentageChange } from '../../../../utils';
import { useBaseChartStyles } from './BaseLineChart.styles';

export interface BaseChartProps {
  title: string;
  data: PriceChartData;
  color?: string;
}

const BaseChart = ({
  title,
  data,
  color = themeColors.green,
}: BaseChartProps) => {
  const theme = useTheme();
  const styles = useBaseChartStyles();
  const { currentPrice, priceChange, chartData } = data;
  
  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  const chartOptions: AgCartesianChartOptions = {
    data: chartData.map((d) => ({ x: d.month, y: d.price })),
    series: [
      {
        type: 'area',
        xKey: 'x',
        yKey: 'y',
        fill: color,
        fillOpacity: 0.3,
        stroke: color,
        strokeWidth: 2,
        marker: {
          enabled: false,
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
            return `$${params.value}`;
          },
        },
        min: 0,
        max: 1000,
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
        <Box sx={styles.priceInfo}>
          <Typography variant="h5" sx={styles.priceValue}>
            {formatCurrency(currentPrice, 2)}
          </Typography>
          <Typography
            variant="body2"
            sx={
              priceChange >= 0 ? styles.priceChange : styles.priceChangeNegative
            }
          >
            {formatPercentageChange(priceChange, 1)}{priceChange >= 0 ? '↑' : '↓'}
          </Typography>
        </Box>
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
    </Box>
  );
};

export default BaseChart;
