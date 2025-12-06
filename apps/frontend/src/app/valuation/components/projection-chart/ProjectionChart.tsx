import { Box, Typography, alpha, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionData } from '../../mock-data/projection-data';
import { formatPercentage, formatCurrency } from '../../../../utils';
import { useProjectionChartStyles } from './ProjectionChart.styles';

const ProjectionChart = () => {
  const theme = useTheme();
  const styles = useProjectionChartStyles();
  const { calculationResults, chartData } = projectionData;

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      {
        type: 'area',
        xKey: 'x',
        yKey: 'y',
        fill: alpha(themeColors.white, 0.1),
        fillOpacity: 1,
        stroke: undefined,
        marker: {
          enabled: false,
        },
      },
      {
        type: 'line',
        xKey: 'x',
        yKey: 'y',
        stroke: themeColors.green,
        strokeWidth: 2,
        marker: {
          enabled: true,
          fill: themeColors.green,
          stroke: themeColors.green,
          size: 8,
        },
      },
    ],
    background: {
      fill: themeColors.black,
    },
    height: 400,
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
          fontSize: parseFloat(theme.typography.body2.fontSize?.toString() || '14'),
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
          fontSize: parseFloat(theme.typography.body2.fontSize?.toString() || '14'),
          formatter: (params: { value: number }) => {
            return formatCurrency(params.value, 0);
          },
        },
        min: 100,
        max: 260,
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
      top: 20,
      right: 20,
      bottom: 40,
      left: 60,
    },
    animation: {
      duration: 1000,
      enabled: true,
    },
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Typography variant="h4" sx={styles.title}>
        {COMPONENT_LABELS.FIVE_YEAR_PROJECTION}
      </Typography>
      <Typography variant="body2" sx={styles.subtitle}>
        {COMPONENT_LABELS.CALCULATION_RESULTS}
      </Typography>

      <Box sx={styles.metricsContainer}>
        <Box sx={styles.metric}>
          <Typography variant="body2" sx={styles.metricLabel}>
            {COMPONENT_LABELS.RETURN_FROM_TODAYS_PRICE}
          </Typography>
          <Typography variant="body1" sx={styles.metricValue}>
            {formatPercentage(calculationResults.returnFromTodaysPrice, 2)}
          </Typography>
        </Box>
        <Box sx={styles.metric}>
          <Typography variant="body2" sx={styles.metricLabel}>
            {COMPONENT_LABELS.ENTRY_PRICE_FOR_30_PERCENT_RETURN}
          </Typography>
          <Typography variant="body1" sx={styles.metricValue}>
            {formatCurrency(calculationResults.entryPriceFor30PercentReturn, 2)}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
    </CardLayout>
  );
};

export default ProjectionChart;
