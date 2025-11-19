import { Box, Typography, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionData } from '../../mock-data/projection-data';

const useProjectionChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: theme.spacing(3),
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.25,
      marginBottom: theme.spacing(0.5),
    },
    subtitle: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      marginBottom: theme.spacing(3),
      marginTop: theme.spacing(1.5),
    },
    metricsContainer: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(4),
      marginBottom: theme.spacing(3),
    },
    metric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    metricLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    metricValue: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    chartContainer: {
      width: '100%',
    },
  };
};

const ProjectionChart = () => {
  const styles = useProjectionChartStyles();
  const { calculationResults, chartData } = projectionData;

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      {
        type: 'area',
        xKey: 'x',
        yKey: 'y',
        fill: 'rgba(255, 255, 255, 0.1)',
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
        min: 100,
        max: 260,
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
      <Typography sx={styles.title}>
        {ComponentLabels.FIVE_YEAR_PROJECTION}
      </Typography>
      <Typography sx={styles.subtitle}>
        {ComponentLabels.CALCULATION_RESULTS}
      </Typography>

      <Box sx={styles.metricsContainer}>
        <Box sx={styles.metric}>
          <Typography sx={styles.metricLabel}>
            {ComponentLabels.RETURN_FROM_TODAYS_PRICE}
          </Typography>
          <Typography sx={styles.metricValue}>
            {calculationResults.returnFromTodaysPrice.toFixed(2)}%
          </Typography>
        </Box>
        <Box sx={styles.metric}>
          <Typography sx={styles.metricLabel}>
            {ComponentLabels.ENTRY_PRICE_FOR_30_PERCENT_RETURN}
          </Typography>
          <Typography sx={styles.metricValue}>
            ${calculationResults.entryPriceFor30PercentReturn.toFixed(2)}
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
