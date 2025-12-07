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

  // Calculate dynamic Y-axis range based on data
  const prices = chartData.map((d) => d.price);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000;
  
  // Add 10% padding above and below the data range
  const range = maxPrice - minPrice;
  const padding = range > 0 ? range * 0.1 : maxPrice * 0.1;
  const yAxisMin = Math.max(0, minPrice - padding);
  const yAxisMax = maxPrice + padding;

  // Determine the best unit for Y-axis labels based on data range
  // Use the maximum value to determine the unit scale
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
  
  // Create Y-axis formatter that uses the determined unit
  const formatYAxisLabel = (value: number): string => {
    const scaledValue = value / divisor;
    // Format with appropriate decimals based on unit
    const decimals = unit === 'T' || unit === 'B' ? 1 : unit === 'M' ? 1 : 0;
    const formatted = scaledValue.toFixed(decimals);
    return unit ? `$${formatted}${unit}` : `$${formatted}`;
  };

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
            return formatYAxisLabel(params.value);
          },
        },
        min: yAxisMin,
        max: yAxisMax,
        nice: true, // Auto-adjust to nice round numbers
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
