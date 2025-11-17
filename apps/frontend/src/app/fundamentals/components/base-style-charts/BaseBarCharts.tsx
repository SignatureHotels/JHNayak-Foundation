import { Box, Typography, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { BarChartData } from '../../utils/types';

const useBaseBarChartStyles = () => {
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
    valueInfo: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    valueText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    valueChange: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.25,
    },
    valueChangeNegative: {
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
  const styles = useBaseBarChartStyles();
  const { currentValue, valueChange, chartData } = data;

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
          color: 'rgba(255, 255, 255, 0.9)',
          fontSize: 12,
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
            return `$${params.value}B`;
          },
        },
        min: 0,
        max: 80,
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
        <Box sx={styles.valueInfo}>
          <Typography sx={styles.valueText}>
            ${currentValue.toFixed(2)}
          </Typography>
          <Typography
            sx={
              valueChange >= 0 ? styles.valueChange : styles.valueChangeNegative
            }
          >
            {Math.abs(valueChange)}%{valueChange >= 0 ? '↑' : '↓'}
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
