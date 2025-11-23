import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ChartConfig } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { formatPercentage } from '../../../../utils';
import CasualityChartLegend from './CasualityChartLegend';
import {
  casualityChartData,
  CasualityChartData,
} from '../../mock-data/casuality-chart-data';

const useCasualityChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    chartContainer: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box',
    },
    chartWrapper: {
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

const CasualityChart = () => {
  const theme = useTheme();
  const styles = useCasualityChartStyles();
  const [showCausality1, setShowCausality1] = useState(true);
  const [showCausality2, setShowCausality2] = useState(true);
  const [showCausality3, setShowCausality3] = useState(false);

  const data: CasualityChartData = casualityChartData;
  const { data: chartData } = data;

  // Build series array based on visibility toggles
  const series: AgCartesianChartOptions['series'] = [];

  if (showCausality1) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'causality1',
      yName: 'Causality 1',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showCausality2) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'causality2',
      yName: 'Causality 2',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showCausality3) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'causality3',
      yName: 'Causality 3',
      stroke: ChartConfig.CASUALITY_CHART.CAUSALITY_3_COLOR,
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
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        min: ChartConfig.CASUALITY_CHART.LEFT_Y_AXIS_MIN,
        max: ChartConfig.CASUALITY_CHART.LEFT_Y_AXIS_MAX,
        nice: false,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.CASUALITY_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.CASUALITY_CHART.AXIS_LABEL_COLOR,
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
    <Box sx={styles.chartContainer}>
      <Box sx={styles.chartWrapper}>
        <AgCharts options={chartOptions} />
      </Box>
      <CasualityChartLegend
        showCausality1={showCausality1}
        showCausality2={showCausality2}
        showCausality3={showCausality3}
        onCausality1Change={setShowCausality1}
        onCausality2Change={setShowCausality2}
        onCausality3Change={setShowCausality3}
      />
    </Box>
  );
};

export default CasualityChart;
