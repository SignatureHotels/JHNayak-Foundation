import { Box, Typography, useTheme, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { StackedBarChartData } from '../../utils/types';

const useBaseStackedBarChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box',
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0),
      ...commonStyles.paddingBottom(0.5),
      flexShrink: 0,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
    legend: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-end',
      ...commonStyles.paddingTop(1),
      fontSize: theme.typography.body2.fontSize || '12px',
      color: themeColors.white,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendColor: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
    },
    legendColorCash: (cashColor: string) => ({
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
      backgroundColor: cashColor,
    }),
    legendColorDebt: (debtColor: string) => ({
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
      backgroundColor: debtColor,
    }),
    legendText: {
      fontSize: theme.typography.body2.fontSize || '12px',
      color: themeColors.white,
    },
    legendTextDebt: {
      fontSize: theme.typography.body2.fontSize || '12px',
      color: themeColors.green,
    },
    legendSeparator: {
      fontSize: theme.typography.body2.fontSize || '12px',
      color: themeColors.white,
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
        nice: true,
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
