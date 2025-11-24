import { Box, Typography, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import {
  sentimentChartData,
  SentimentChartData,
} from '../../mock-data/sentiment-chart-data';
import { formatCurrency } from '../../../../utils';
import { useSentimentChartStyles } from './SentimentScore.styles';

interface SentimentChartProps {
  data?: SentimentChartData;
}

const SentimentChart = ({ data = sentimentChartData }: SentimentChartProps) => {
  const styles = useSentimentChartStyles();
  const { data: chartData, events } = data;

  // Transform data for chart
  const transformedData = chartData.map((d) => ({
    month: d.month,
    sentimentScore: d.sentimentScore,
    stockPrice: d.stockPrice,
  }));

  const chartOptions: AgCartesianChartOptions = {
    data: transformedData,
    series: [
      {
        type: 'line',
        xKey: 'month',
        yKey: 'sentimentScore',
        yName: 'Sentiment Score',
        stroke: themeColors.green,
        strokeWidth: 2,
        lineDash: [5, 5],
        marker: {
          enabled: false,
        },
      },
      {
        type: 'line',
        xKey: 'month',
        yKey: 'stockPrice',
        yName: 'Stock Price',
        stroke: themeColors.white,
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
    legend: {
      enabled: false, // Custom legend below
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
        },
        keys: ['sentimentScore'],
        min: -2,
        max: 3,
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
      {
        type: 'number',
        position: 'right',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
          formatter: (params: { value: number }) => {
            return formatCurrency(params.value, 0);
          },
        },
        keys: ['stockPrice'],
        min: 119,
        max: 125,
        nice: false,
        gridLine: {
          enabled: false,
        },
      },
    ],
    padding: {
      top: 5,
      right: 5,
      bottom: 5,
      left: 5,
    },
    animation: {
      duration: 1000,
      enabled: true,
    },
  };

  // Calculate positions for event annotations (simplified - would need actual chart coordinates in production)
  const getEventPosition = (month: string) => {
    const monthIndex = chartData.findIndex((d) => d.month === month);
    const totalMonths = chartData.length;
    // Approximate position based on month index (would need actual chart coordinates)
    return {
      left: `${((monthIndex + 0.5) / totalMonths) * 100}%`,
    };
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
        {/* Event Annotations Overlay */}
        <Box sx={styles.annotationsContainer}>
          {events.map((event, index) => {
            const position = getEventPosition(event.month);
            const eventColor =
              event.type === 'high' ? themeColors.green : themeColors.red;
            const isHigh = event.type === 'high';

            return (
              <Box key={index} sx={styles.getEventContainer(position.left)}>
                {/* Event Marker */}
                <Box sx={styles.getEventMarker(eventColor)} />
                {/* Vertical Line */}
                <Box sx={styles.getEventLine(eventColor, isHigh)} />
                {/* Annotation Box */}
                <Box sx={styles.getEventAnnotation(eventColor, isHigh)}>
                  <Typography sx={styles.eventLabel}>{event.label}</Typography>
                  <Typography sx={styles.eventDescription}>
                    {event.description}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Box sx={styles.legend}>
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.green, true)} />
          <Box sx={styles.legendText}>Sentiment Score</Box>
        </Box>
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.white, false)} />
          <Box sx={styles.legendText}>Stock Price</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SentimentChart;
