import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { PriceChartData } from '../../utils/types';
import {
  formatPercentageChange,
  formatCurrencyCompact,
} from '../../../../utils';
import { useBaseChartStyles } from './BaseLineChart.styles';

export interface BaseChartProps {
  title: string;
  data: PriceChartData;
  color?: string;
  yAxisDecimals?: number; // Number of decimal places for Y-axis labels (default: 0)
  showHeaderValues?: boolean; // Show price and percentage change in header (default: false)
}

const BaseChart = ({
  title,
  data,
  color = themeColors.green,
  yAxisDecimals = 0,
  showHeaderValues = false,
}: BaseChartProps) => {
  const theme = useTheme();
  const styles = useBaseChartStyles();
  const { currentPrice, priceChange, chartData } = data;

  // Debug: Log chart data
  if (process.env.NODE_ENV === 'development') {
    console.log('BaseLineChart received data:', {
      currentPrice,
      priceChange,
      chartDataLength: chartData?.length || 0,
      chartData: chartData,
      firstDataPoint: chartData?.[0],
      lastDataPoint: chartData?.[chartData?.length - 1],
    });
  }

  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  // Validate chartData before processing
  if (!chartData || chartData.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('BaseLineChart: No chart data provided', {
        data,
        chartData,
      });
    }
    return (
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            {title}
          </Typography>
          {showHeaderValues && (
            <Box sx={styles.priceInfo}>
              <Typography variant="h5" sx={styles.priceValue}>
                {formatCurrencyCompact(currentPrice, 1, true, true)}
              </Typography>
              <Typography
                variant="body2"
                sx={
                  priceChange >= 0
                    ? styles.priceChange
                    : styles.priceChangeNegative
                }
              >
                {formatPercentageChange(priceChange, 1)}
                {priceChange >= 0 ? '↑' : '↓'}
              </Typography>
            </Box>
          )}
        </Box>
        <Box sx={styles.chartContainer}>
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255,255,255,0.5)',
              textAlign: 'center',
              padding: 4,
            }}
          >
            No data to display
          </Typography>
        </Box>
      </Box>
    );
  }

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
    // Format with specified decimal places (default: 0 for whole numbers)
    const formatted = scaledValue.toFixed(yAxisDecimals);
    return unit ? `$${formatted}${unit}` : `$${formatted}`;
  };

  // Transform chart data for AG Charts
  const transformedChartData = chartData.map((d) => {
    const price =
      typeof d.price === 'number' ? d.price : parseFloat(String(d.price)) || 0;
    return {
      x: d.month,
      y: price,
    };
  });

  // For single data point, duplicate it to create a visible line/area
  // AG Charts area chart needs at least 2 points to render properly
  const finalChartData =
    transformedChartData.length === 1
      ? [
          { x: transformedChartData[0].x, y: transformedChartData[0].y },
          { x: transformedChartData[0].x, y: transformedChartData[0].y },
        ]
      : transformedChartData;

  // Debug: Log transformed data
  if (process.env.NODE_ENV === 'development') {
    console.log('📊 AG Charts Data:', {
      originalDataLength: transformedChartData.length,
      finalDataLength: finalChartData.length,
      transformedData: transformedChartData,
      finalData: finalChartData,
      firstPoint: finalChartData[0],
      isSinglePoint: transformedChartData.length === 1,
    });
  }

  const chartOptions: AgCartesianChartOptions = {
    data: finalChartData,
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
          enabled: transformedChartData.length <= 2, // Enable markers for single or few data points
          size: 6,
          fill: color,
          stroke: color,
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
          <Box sx={styles.priceInfo}>
            <Typography variant="h5" sx={styles.priceValue}>
              {formatCurrencyCompact(currentPrice, 1, true, true)}
            </Typography>
            <Typography
              variant="body2"
              sx={
                priceChange >= 0
                  ? styles.priceChange
                  : styles.priceChangeNegative
              }
            >
              {formatPercentageChange(priceChange, 1)}
              {priceChange >= 0 ? '↑' : '↓'}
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

export default BaseChart;
