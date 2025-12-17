import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { PortfolioChartDataPoint } from '../../utils/types';
import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { usePortfolioValueChartStyles } from './PortfolioValue.styles';
import { usePortfolioBenchmarkDrawdownValueTrend } from '../../../../api-hooks/portfolio/usePortfolioBenchmarkDrawdownValueTrend';
import { usePortfolioStocksEvents } from '../../../../api-hooks/portfolio/usePortfolioStocksEvents';
import { transformTo90DaysChartData } from '../../utils/transformBenchmarkData';
import { LoadingFallbackComponents } from '../../../../components';
import { themeColors } from '../../../../theme/palette';
import { formatCurrencyCompact } from '../../../../utils';

interface PortfolioValueChartProps {
  showBenchmark: boolean;
  showDrawdown: boolean;
}

const PortfolioValueChart = ({
  showBenchmark,
  showDrawdown,
}: PortfolioValueChartProps) => {
  const styles = usePortfolioValueChartStyles();

  // Extract style values to prevent unnecessary re-renders
  const portfolioStrokeColor = styles.portfolioStrokeColor;
  const portfolioMarkerFill = styles.portfolioMarkerFill;
  const eventFill = styles.eventFill;
  const backgroundColor = styles.backgroundColor;
  const chartHeight = styles.chartHeight;

  // Fetch real data from API using API types directly
  const {
    data: apiData,
    isLoading: isLoadingTrend,
    error: errorTrend,
  } = usePortfolioBenchmarkDrawdownValueTrend(1);

  const {
    data: eventsData,
    isLoading: isLoadingEvents,
    error: errorEvents,
  } = usePortfolioStocksEvents(1);

  const isLoading = isLoadingTrend || isLoadingEvents;
  const error = errorTrend || errorEvents;

  // Transform API data to chart format (chart-specific formatting, using API types directly)
  const chartData = useMemo<PortfolioChartDataPoint[]>(() => {
    if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
      return [];
    }
    return transformTo90DaysChartData(apiData, eventsData);
  }, [apiData, eventsData]);

  // Calculate min and max for Y-axis dynamically based on actual data
  // Scale Y-axis to highest value in data for better chart visibility
  const yValues = useMemo(() => {
    const portfolioValues = chartData
      .map((d) => d.y)
      .filter((v) => v !== undefined && v !== null && !isNaN(v)) as number[];
    const benchmarkValues = showBenchmark
      ? (chartData
        .map((d) => d.benchmark)
        .filter(
          (v) => v !== undefined && v !== null && !isNaN(v)
        ) as number[])
      : [];
    const allValues = [...portfolioValues, ...benchmarkValues];

    if (allValues.length === 0) {
      return { min: 0, max: 70000 }; // Default to 70k if no data
    }

    const min = 0; // Always start from 0
    const maxValue = Math.max(...allValues);

    // Calculate max with nice intervals that show appropriate tick marks
    let max: number;
    if (maxValue < 10000) {
      // Very small values: round up to next 5k
      max = Math.ceil(maxValue / 5000) * 5000;
      if (max === maxValue) max += 5000; // Add one more interval
    } else if (maxValue < 100000) {
      // Small to medium values: round up to next 10k interval
      // This ensures we show nice labels like 20k, 30k, 40k, 50k, 60k, 70k
      const roundedUp = Math.ceil(maxValue / 10000) * 10000;
      // If max is around 60k, show up to 70k
      if (roundedUp <= 60000) {
        max = 70000;
      } else {
        // Add one more 10k interval for padding
        max = roundedUp + 10000;
      }
    } else if (maxValue < 1000000) {
      // Medium values: round up to next 100k and add 10% padding
      const roundedUp = Math.ceil(maxValue / 100000) * 100000;
      max = roundedUp * 1.1;
    } else {
      // Large values: round up to next 100k and add 10% padding
      const roundedUp = Math.ceil(maxValue / 100000) * 100000;
      max = roundedUp * 1.1;
    }

    return {
      min,
      max,
    };
  }, [chartData, showBenchmark]);

  const chartOptions = useMemo<AgCartesianChartOptions>(() => {
    // Separate data points with and without events
    const regularData = chartData.filter((d) => !d.event);
    const eventDataPoints = chartData.filter((d) => d.event);

    type SeriesType =
      | import('ag-charts-community').AgLineSeriesOptions
      | import('ag-charts-community').AgAreaSeriesOptions
      | import('ag-charts-community').AgScatterSeriesOptions;

    const series: SeriesType[] = [
      {
        type: 'line' as const,
        xKey: 'x',
        yKey: 'y',
        yName: 'Portfolio',
        stroke: portfolioStrokeColor,
        data: regularData.length > 0 ? regularData : chartData, // Use all data if no events
        marker: {
          fill: portfolioMarkerFill,
          enabled: true,
          size: 4,
        },
      },
    ];

    // Add events as orange markers on the portfolio line
    if (eventDataPoints.length > 0) {
      series.push({
        type: 'scatter' as const,
        xKey: 'x',
        yKey: 'y',
        yName: 'Events',
        data: eventDataPoints,
        fill: eventFill,
        size: 12,
      } as import('ag-charts-community').AgScatterSeriesOptions);
    }

    // Add benchmark series if enabled
    if (showBenchmark) {
      series.push({
        type: 'line' as const,
        xKey: 'x',
        yKey: 'benchmark',
        yName: 'Benchmark',
        stroke: themeColors.lightBlue,
        strokeWidth: 2,
        lineDash: [5, 5], // Dashed line
        marker: {
          enabled: false,
          fill: themeColors.lightBlue, // Must be a valid color, even if disabled
          size: 0,
        },
      });
    }

    // Add drawdown series if enabled
    if (showDrawdown) {
      series.push({
        type: 'area' as const,
        xKey: 'x',
        yKey: 'drawdown',
        yName: 'Drawdown',
        fill: alpha(themeColors.red, 0.2),
        stroke: themeColors.red,
        strokeWidth: 1,
        marker: {
          enabled: false,
          fill: themeColors.lightBlue, // Must be a valid color, even if disabled
          size: 0,
        },
      });
    }

    return {
      data: chartData,
      series,
      background: {
        fill: backgroundColor,
      },
      height: chartHeight,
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
              // Use formatter utility for consistent currency formatting
              return formatCurrencyCompact(params.value, 1);
            },
          },
          min: yValues.min,
          max: yValues.max,
          nice: false, // Use exact min/max to match image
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
        top: 20,
        right: 20,
        bottom: 40,
        left: 40, // Reduced from 60 to make chart wider
      },
      legend: {
        enabled: true,
        position: 'bottom',
        item: {
          label: {
            color: alpha(themeColors.white, 0.7),
            fontSize: 12,
          },
        },
      },
    };
  }, [
    chartData,
    showBenchmark,
    showDrawdown,
    yValues,
    portfolioStrokeColor,
    portfolioMarkerFill,
    eventFill,
    backgroundColor,
    chartHeight,
  ]);

  if (isLoading) {
    return (
      <Box sx={styles.root}>
        <LoadingFallbackComponents />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={styles.root}>
        <Box sx={styles.errorContainer}>
          <Typography variant="body2" color="error">
            Failed to load portfolio value data
          </Typography>
        </Box>
      </Box>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <Box sx={styles.root}>
        <Box sx={styles.emptyContainer}>
          <Typography variant="body2" color="textSecondary">
            No data available for the last 90 days
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={styles.root}>
      <AgCharts options={chartOptions} />
    </Box>
  );
};

export default PortfolioValueChart;
