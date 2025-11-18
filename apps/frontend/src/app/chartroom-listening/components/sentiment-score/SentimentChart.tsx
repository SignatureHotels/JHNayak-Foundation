import { Box, Typography, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import {
  sentimentChartData,
  SentimentChartData,
} from '../../mock-data/sentiment-chart-data';

const useSentimentChartStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
      marginBottom: theme.spacing(3),
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      display: 'flex',
      alignItems: 'stretch',
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      position: 'relative',
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
    legend: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing(2),
      paddingTop: theme.spacing(1),
      flexShrink: 0,
    },
    legendItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.5),
    },
    legendLine: (color: string, isDashed: boolean) => ({
      width: '24px',
      height: '2px',
      backgroundColor: 'transparent',
      borderTop: isDashed ? `2px dashed ${color}` : `2px solid ${color}`,
      borderBottom: 'none',
    }),
    legendText: {
      fontSize: '12px',
      color: ComponentColors.TEXT_WHITE,
      fontWeight: 400,
    },
    annotationsContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      padding: theme.spacing(2, 3),
      '& > *': {
        pointerEvents: 'auto',
      },
    },
    eventMarker: (color: string) => ({
      position: 'absolute',
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: color,
      border: `2px solid ${color}`,
      transform: 'translate(-50%, -50%)',
      cursor: 'pointer',
      zIndex: 5,
    }),
    eventLine: (color: string) => ({
      position: 'absolute',
      width: '2px',
      backgroundColor: color,
      transform: 'translateX(-50%)',
      opacity: 0,
      transition: 'opacity 0.2s ease-in-out',
    }),
    eventLineVisible: {
      opacity: 1,
    },
    eventAnnotation: (color: string, isHigh: boolean) => ({
      position: 'absolute',
      backgroundColor: color,
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5, 1),
      borderRadius: theme.spacing(0.5),
      fontSize: '11px',
      fontWeight: 500,
      transform: isHigh ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      marginBottom: isHigh ? theme.spacing(0.5) : 0,
      marginTop: isHigh ? 0 : theme.spacing(0.5),
      whiteSpace: 'nowrap',
      pointerEvents: 'auto',
      opacity: 0,
      visibility: 'hidden',
      transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
    }),
    eventAnnotationVisible: {
      opacity: 1,
      visibility: 'visible',
    },
    eventContainer: {
      '&:hover': {
        '& $eventLine': {
          opacity: 1,
        },
        '& $eventAnnotation': {
          opacity: 1,
          visibility: 'visible',
        },
      },
    },
    eventLabel: {
      fontSize: '10px',
      fontWeight: 600,
      marginBottom: theme.spacing(0.25),
    },
    eventDescription: {
      fontSize: '9px',
      fontWeight: 400,
      opacity: 0.9,
    },
  };
};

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
        stroke: ComponentColors.TEXT_WHITE,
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
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: 12,
        },
        gridLine: {
          style: [
            {
              stroke: 'rgba(255, 255, 255, 0.1)',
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
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: 12,
        },
        keys: ['sentimentScore'],
        min: -2,
        max: 3,
        nice: false,
        gridLine: {
          style: [
            {
              stroke: 'rgba(255, 255, 255, 0.1)',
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
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: 12,
          formatter: (params: { value: number }) => {
            return `$${params.value}`;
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
              <Box
                key={index}
                sx={{
                  position: 'absolute',
                  left: position.left,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 10,
                  cursor: 'pointer',
                  '&:hover': {
                    '& > div:nth-of-type(2)': {
                      opacity: 1,
                    },
                    '& > div:nth-of-type(3)': {
                      opacity: 1,
                      visibility: 'visible',
                    },
                  },
                }}
              >
                {/* Event Marker */}
                <Box sx={styles.eventMarker(eventColor)} />
                {/* Vertical Line */}
                <Box
                  sx={{
                    ...styles.eventLine(eventColor),
                    height: isHigh ? '60px' : '60px',
                    top: isHigh ? '-30px' : '4px',
                  }}
                />
                {/* Annotation Box */}
                <Box
                  sx={{
                    ...styles.eventAnnotation(eventColor, isHigh),
                    top: isHigh ? '-90px' : '70px',
                  }}
                >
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
          <Box sx={styles.legendLine(themeColors.green, true)} />
          <Box sx={styles.legendText}>Sentiment Score</Box>
        </Box>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendLine(ComponentColors.TEXT_WHITE, false)} />
          <Box sx={styles.legendText}>Stock Price</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default SentimentChart;
