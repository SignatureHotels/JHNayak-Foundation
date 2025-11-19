import { Box, Typography, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { StackedBarChartData } from '../../utils/types';

const useBaseStackedBarChartStyles = () => {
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
    legend: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: theme.spacing(1),
      paddingTop: theme.spacing(1),
      fontSize: '12px',
      color: ComponentColors.TEXT_WHITE,
    },
    legendItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.5),
    },
    legendColor: {
      width: '12px',
      height: '12px',
      borderRadius: '2px',
    },
    legendColorCash: (cashColor: string) => ({
      width: '12px',
      height: '12px',
      borderRadius: '2px',
      backgroundColor: cashColor,
    }),
    legendColorDebt: (debtColor: string) => ({
      width: '12px',
      height: '12px',
      borderRadius: '2px',
      backgroundColor: debtColor,
    }),
    legendText: {
      fontSize: '12px',
      color: ComponentColors.TEXT_WHITE,
    },
    legendTextDebt: {
      fontSize: '12px',
      color: themeColors.green,
    },
    legendSeparator: {
      fontSize: '12px',
      color: ComponentColors.TEXT_WHITE,
    },
  };
};

export interface BaseStackedBarChartProps {
  title: string;
  data: StackedBarChartData;
  cashColor?: string;
  debtColor?: string;
}

const BaseStackedBarChart = ({
  title,
  data,
  cashColor = themeColors.green,
  debtColor = themeColors.white,
}: BaseStackedBarChartProps) => {
  const styles = useBaseStackedBarChartStyles();
  const { chartData } = data;

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'cash',
        yName: 'Total Cash',
        stacked: true,
        fill: cashColor,
        stroke: cashColor,
        cornerRadius: 0,
      },
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'debt',
        yName: 'Debt',
        stacked: true,
        fill: debtColor,
        stroke: debtColor,
        cornerRadius: 0,
      },
    ],
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
    legend: {
      enabled: false,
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
          formatter: (params: { value: number }) => {
            return `$${params.value}`;
          },
        },
        min: 0,
        max: 1000,
        nice: true,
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
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
      <Box sx={styles.legend}>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorCash(cashColor)} />
          <Typography sx={styles.legendText}>Total Cash</Typography>
        </Box>
        <Typography sx={styles.legendSeparator}>/</Typography>
        <Box sx={styles.legendItem}>
          <Box sx={styles.legendColorDebt(debtColor)} />
          <Typography sx={styles.legendTextDebt}>Debt</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BaseStackedBarChart;

