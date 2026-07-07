import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { PriceChartData } from '../../utils/types';
import {
  formatPercentageChange,
  formatCurrencyCompact,
  formatAmount,
  getCurrencySymbol,
} from '../../../../utils';
import { useBaseChartStyles } from './BaseLineChart.styles';
import {
  getPriceAxisScale,
} from '../../../insights/utils/price-formatting';

export interface BaseChartProps {
  title: string;
  data: PriceChartData;
  color?: string;
  currencyCode?: string;
  yAxisDecimals?: number; // Number of decimal places for Y-axis labels (default: 0)
  headerPriceDecimals?: number;
  headerPercentDecimals?: number;
  usePriceAxisScale?: boolean;
  showHeaderValues?: boolean; // Show price and percentage change in header (default: false)
  chartType?: 'area' | 'line';
  forceAllXAxisTicks?: boolean;
  xAxisLabelInterval?: number;
  xAxisLabelRotation?: number;
}

const BaseChart = ({
  title,
  data,
  color = themeColors.green,
  currencyCode,
  yAxisDecimals = 0,
  headerPriceDecimals,
  headerPercentDecimals,
  usePriceAxisScale = false,
  showHeaderValues = false,
  xAxisLabelRotation = 0,
  chartType = 'area',
  forceAllXAxisTicks = false,
  xAxisLabelInterval = 1,
}: BaseChartProps) => {
  const theme = useTheme();
  const styles = useBaseChartStyles();
  const { currentPrice, priceChange, chartData } = data;

  const formatHeaderPrice = () => {
    if (headerPriceDecimals !== undefined) {
      const amount = formatAmount(currentPrice, headerPriceDecimals);
      return currencyCode ? `${currencyCode} ${amount}` : amount;
    }

    return formatCurrencyCompact(currentPrice, 1, true, true, currencyCode);
  };

  const formatHeaderPercent = () => {
    const decimals = headerPercentDecimals ?? 1;
    return formatPercentageChange(priceChange, decimals);
  };

  const headerPriceNode = (
    <Box sx={styles.priceInfo}>
      <Typography variant="h5" sx={styles.priceValue}>
        {formatHeaderPrice()}
      </Typography>
      <Typography
        variant="body2"
        sx={
          priceChange >= 0 ? styles.priceChange : styles.priceChangeNegative
        }
      >
        {formatHeaderPercent()}
        {priceChange >= 0 ? '↑' : '↓'}
      </Typography>
    </Box>
  );

  // Parse fontSize from theme (ag-Charts expects number, not string)
  const chartFontSize = parseInt(
    theme.typography.body2.fontSize?.toString() || '14',
    10
  );

  // Validate chartData before processing
  if (!chartData || chartData.length === 0) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            {title}
          </Typography>
          {showHeaderValues && headerPriceNode}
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

  const priceAxisScale = usePriceAxisScale
    ? getPriceAxisScale(minPrice, maxPrice)
    : null;

  // Add 10% padding above and below the data range
  const range = maxPrice - minPrice;
  const padding =
    range > 0
      ? range * 0.1
      : Math.max(Math.abs(minPrice), Math.abs(maxPrice)) * 0.1;

  // Calculate Y-axis min and max, handling negative values properly
  let yAxisMin = priceAxisScale?.min ?? minPrice - padding;
  let yAxisMax = priceAxisScale?.max ?? maxPrice + padding;

  // If all values are positive, ensure min is at least 0
  // Otherwise, allow negative values (for losses, negative metrics, etc.)
  if (!usePriceAxisScale && minPrice >= 0 && maxPrice >= 0) {
    yAxisMin = Math.max(0, minPrice - padding);
  }

  // Ensure min < max (AG Charts requirement)
  if (yAxisMin >= yAxisMax) {
    // If invalid, adjust to ensure valid range
    const center = (minPrice + maxPrice) / 2;
    const safeRange = Math.max(Math.abs(minPrice), Math.abs(maxPrice), 1) * 0.2;
    yAxisMin = center - safeRange;
    yAxisMax = center + safeRange;
  }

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
  const symbol = currencyCode === '' ? '' : getCurrencySymbol(currencyCode);

  // Create Y-axis formatter that uses the determined unit
  const formatYAxisLabel = (value: number): string => {
    const scaledValue = value / divisor;
    // Format with specified decimal places (default: 0 for whole numbers)
    const formatted = scaledValue.toFixed(yAxisDecimals);
    return unit ? `${symbol}${formatted}${unit}` : `${symbol}${formatted}`;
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

  // Get the last label to apply custom formatting
  const lastLabel =
    finalChartData.length > 0
      ? finalChartData[finalChartData.length - 1].x
      : null;

  const chartOptions: AgCartesianChartOptions = {
    data: finalChartData,
    series: [
      {
        type: chartType,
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
          rotation: xAxisLabelRotation,
          avoidCollisions: !forceAllXAxisTicks,
          formatter: (params: { value: string; index: number }) => {
            if (
              xAxisLabelInterval > 1 &&
              params.index % xAxisLabelInterval !== 0
            ) {
              return '';
            }
            // Hack: Add trailing spaces to the last label to visually shift it to the left
            // This prevents it from being cut off by the chart container right edge
            if (lastLabel && params.value === lastLabel) {
              return `${params.value}      `;
            }
            return params.value;
          },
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
        nice: !usePriceAxisScale,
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
      right: 35, // Increased padding to prevent last x-axis label from being cut off
      bottom: 5,
      left: 2,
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
        {showHeaderValues && headerPriceNode}
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
    </Box>
  );
};

export default BaseChart;
