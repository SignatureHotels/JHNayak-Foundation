import { Box, Typography, useTheme, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionData } from '../../mock-data/projection-data';
import { formatPercentage, formatCurrency } from '../../../../utils';

const useProjectionChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
      display: 'flex',
      flexDirection: 'column',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      lineHeight: 1.25,
      ...commonStyles.mb(0.5),
    },
    subtitle: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
      ...commonStyles.mb(3),
      ...commonStyles.mt(1.5),
    },
    metricsContainer: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.mb(3),
    },
    metric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    metricLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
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
      <Typography sx={styles.title}>
        {COMPONENT_LABELS.FIVE_YEAR_PROJECTION}
      </Typography>
      <Typography sx={styles.subtitle}>
        {COMPONENT_LABELS.CALCULATION_RESULTS}
      </Typography>

      <Box sx={styles.metricsContainer}>
        <Box sx={styles.metric}>
          <Typography sx={styles.metricLabel}>
            {COMPONENT_LABELS.RETURN_FROM_TODAYS_PRICE}
          </Typography>
          <Typography sx={styles.metricValue}>
            {formatPercentage(calculationResults.returnFromTodaysPrice, 2)}
          </Typography>
        </Box>
        <Box sx={styles.metric}>
          <Typography sx={styles.metricLabel}>
            {COMPONENT_LABELS.ENTRY_PRICE_FOR_30_PERCENT_RETURN}
          </Typography>
          <Typography sx={styles.metricValue}>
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
