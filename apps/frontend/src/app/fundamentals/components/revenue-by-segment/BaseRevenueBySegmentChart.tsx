import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { themeColors } from '../../../../theme/palette';
import { RevenueBySegmentData } from '../../utils/types';
import { useBaseRevenueBySegmentChartStyles } from './BaseRevenueBySegmentChart.styles';

export interface BaseRevenueBySegmentChartProps {
  title: string;
  data: RevenueBySegmentData;
  automotiveColor?: string;
  dataCenterColor?: string;
  gamingColor?: string;
  professionalVisualizationColor?: string;
}

const BaseRevenueBySegmentChart = ({
  title,
  data,
  automotiveColor = alpha(themeColors.white, 0.5), // Light grey
  dataCenterColor = themeColors.green, // Bright green
  gamingColor = themeColors.lightBlue, // Light blue
  professionalVisualizationColor = '#FFB900', // Yellow
}: BaseRevenueBySegmentChartProps) => {
  const theme = useTheme();
  const styles = useBaseRevenueBySegmentChartStyles();
  const { chartData } = data;

  // Parse fontSize from theme (ag-Charts expects number, not string)
  // Use smaller font size for better fit
  const chartFontSize = parseInt(
    theme.typography.caption.fontSize?.toString() || '12',
    10
  );

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      // Stacking order: bottom to top
      // 1. Automotive (bottom - grey)
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'automotive',
        yName: 'Automotive',
        stacked: true,
        fill: automotiveColor,
        stroke: automotiveColor,
        cornerRadius: 0,
      },
      // 2. Professional Visualization (second from bottom - yellow)
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'professionalVisualization',
        yName: 'Professional Visualization',
        stacked: true,
        fill: professionalVisualizationColor,
        stroke: professionalVisualizationColor,
        cornerRadius: 0,
      },
      // 3. Gaming (third from bottom - blue)
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'gaming',
        yName: 'Gaming',
        stacked: true,
        fill: gamingColor,
        stroke: gamingColor,
        cornerRadius: 0,
      },
      // 4. Data Center (top - bright green)
      {
        type: 'bar',
        xKey: 'month',
        yKey: 'dataCenter',
        yName: 'Data Center',
        stacked: true,
        fill: dataCenterColor,
        stroke: dataCenterColor,
        cornerRadius: 0,
      },
    ],
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
    legend: {
      enabled: false, // We'll use custom legend below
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
            return `${params.value}b`;
          },
        },
        min: 0,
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
        <Typography variant="h5" sx={styles.title}>
          {title}
        </Typography>
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
    </Box>
  );
};

export default BaseRevenueBySegmentChart;
