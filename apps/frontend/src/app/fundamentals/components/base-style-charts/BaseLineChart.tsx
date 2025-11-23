import { Box, Typography, alpha } from '@mui/material';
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
  const styles = useBaseChartStyles();
  const { currentPrice, priceChange, chartData } = data;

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
        <Box sx={styles.priceInfo}>
          <Typography sx={styles.priceValue}>
            {formatCurrency(currentPrice, 2)}
          </Typography>
          <Typography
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
