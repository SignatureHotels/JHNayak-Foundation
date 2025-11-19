import { Box, Typography, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { PriceChartData } from '../../utils/types';

const useBaseChartStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(0),
      paddingBottom: theme.spacing(0.5),
      flexShrink: 0,
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    priceInfo: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    priceValue: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    priceChange: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.25,
    },
    priceChangeNegative: {
      color: themeColors.red,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.25,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      display: 'flex',
      alignItems: 'stretch',
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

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
              stroke: 'rgba(255, 255, 255, 0.1)',
              lineDash: [4, 4],
            },
          ],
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

  return (
    <Box sx={styles.container}>
      <Box sx={styles.header}>
        <Typography sx={styles.title}>{title}</Typography>
        <Box sx={styles.priceInfo}>
          <Typography sx={styles.priceValue}>
            ${currentPrice.toFixed(2)}
          </Typography>
          <Typography
            sx={
              priceChange >= 0 ? styles.priceChange : styles.priceChangeNegative
            }
          >
            {Math.abs(priceChange)}%{priceChange >= 0 ? '↑' : '↓'}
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
