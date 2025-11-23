import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import {
  COMPONENT_COLORS,
  ChartConfig,
  ChartLabels,
} from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatPercentage } from '../../../../utils';
import { SectionHeader } from '../../../../components/section-header';
import VolatilityChartHeader from './VolatilityChartHeader';
import VolatilityChartLegend from './VolatilityChartLegend';
import {
  volatilityChartData,
  VolatilityChartData,
} from '../../mock-data/volatility-chart-data';

const useVolatilityOverviewChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      height: `${ChartConfig.VOLATILITY_CHART.HEIGHT}px`,
      ...commonStyles.flexColumnGap(0),
      width: '100%',
    },
    headerContainer: {
      width: '100%',
      flexShrink: 0,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative',
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

const VolatilityOverviewChart = () => {
  const theme = useTheme();
  const styles = useVolatilityOverviewChartStyles();
  const [show30Days, setShow30Days] = useState(true);
  const [show60Days, setShow60Days] = useState(true);
  const [show90Days, setShow90Days] = useState(false);

  const data: VolatilityChartData = volatilityChartData;
  const { data: chartData } = data;

  // Build series array based on visibility toggles
  const series: AgCartesianChartOptions['series'] = [];

  if (show30Days) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'volatility30Days',
      yName: '30 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (show60Days) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'volatility60Days',
      yName: '60 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (show90Days) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'volatility90Days',
      yName: '90 Days Volatility',
      stroke: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series,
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
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        min: ChartConfig.VOLATILITY_CHART.LEFT_Y_AXIS_MIN,
        max: ChartConfig.VOLATILITY_CHART.LEFT_Y_AXIS_MAX,
        nice: false,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.VOLATILITY_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.VOLATILITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
          formatter: (params: { value: number }) => {
            return formatPercentage(params.value);
          },
        },
        min: 20,
        max: 70,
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

  return (
    <Box sx={styles.container}>
      <SectionHeader title={ChartLabels.VOLATILITY_OVERVIEW} innerHeader />
      <CardLayout variant="black" sx={styles.cardContainer}>
        <Box sx={styles.headerContainer}>
          <VolatilityChartHeader
            show30Days={show30Days}
            show60Days={show60Days}
            show90Days={show90Days}
            on30DaysChange={setShow30Days}
            on60DaysChange={setShow60Days}
            on90DaysChange={setShow90Days}
          />
        </Box>
        <Box sx={styles.chartContainer}>
          <AgCharts options={chartOptions} />
        </Box>
        <VolatilityChartLegend
          show30Days={show30Days}
          show60Days={show60Days}
          show90Days={show90Days}
        />
      </CardLayout>
    </Box>
  );
};

export default VolatilityOverviewChart;
