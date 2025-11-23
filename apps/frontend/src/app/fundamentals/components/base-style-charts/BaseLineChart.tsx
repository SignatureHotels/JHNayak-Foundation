import { Box, Typography, useTheme, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { PriceChartData } from '../../utils/types';
import { formatCurrency, formatPercentageChange } from '../../../../utils';

const useBaseChartStyles = () => {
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
    priceInfo: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mr(4), // Add right margin to make room for expand icon
    },
    priceValue: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    priceChange: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.25,
    },
    priceChangeNegative: {
      color: themeColors.red,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
        <Box sx={styles.priceInfo}>
          <Typography sx={styles.priceValue}>
            {formatCurrency(currentPrice, 2)}
          </Typography>
          <Typography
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
