import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { ChartConfig } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { formatPercentage } from '../../../../utils';
import { ChartHeader, ChartLegend } from './';
import {
  insightsChartData,
  InsightsChartData,
} from '../../mock-data/insights-chart-data';
import { useInsightsChartStyles } from './InsightsChart.styles';

interface InsightsChartProps {
  stockId: number;
}

const InsightsChart = ({ stockId }: InsightsChartProps) => {
  const theme = useTheme();
  const styles = useInsightsChartStyles();
  const [showForex, setShowForex] = useState(true);
  const [showHSI, setShowHSI] = useState(true);
  const [showPeer, setShowPeer] = useState(false);
  const [showMarketIndex, setShowMarketIndex] = useState(false);

  // TODO: Replace mock data with API call using stockId
  // const { data: chartData } = useStockInsightsChart(stockId);
  const data: InsightsChartData = insightsChartData;
  const { data: chartData } = data;

  // Build series array based on visibility toggles
  const series: AgCartesianChartOptions['series'] = [];

  if (showForex) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'forex',
      yName: 'Forex',
      stroke: ChartConfig.RSI_CHART.FOREX_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showHSI) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'hsi',
      yName: 'HSI',
      stroke: ChartConfig.RSI_CHART.HSI_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showPeer) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'peer',
      yName: 'Peer',
      stroke: ChartConfig.RSI_CHART.PEER_COLOR,
      strokeWidth: 2,
      marker: {
        enabled: false,
      },
    });
  }

  if (showMarketIndex) {
    series.push({
      type: 'line',
      xKey: 'month',
      yKey: 'marketIndex',
      yName: 'Market Index',
      stroke: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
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
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        gridLine: {
          style: [
            {
              stroke: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
          fontSize:
            typeof theme.typography.body2.fontSize === 'number'
              ? theme.typography.body2.fontSize
              : parseInt(theme.typography.body2.fontSize || '14', 10) || 14,
        },
        min: ChartConfig.RSI_CHART.LEFT_Y_AXIS_MIN,
        max: ChartConfig.RSI_CHART.LEFT_Y_AXIS_MAX,
        nice: false,
        gridLine: {
          style: [
            {
              stroke: ChartConfig.RSI_CHART.GRID_LINE_COLOR,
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
          color: ChartConfig.RSI_CHART.AXIS_LABEL_COLOR,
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
    <CardLayout variant="black" sx={styles.cardContainer}>
      <Box sx={styles.headerContainer}>
        <ChartHeader
          showForex={showForex}
          showHSI={showHSI}
          showPeer={showPeer}
          showMarketIndex={showMarketIndex}
          onForexChange={setShowForex}
          onHSIChange={setShowHSI}
          onPeerChange={setShowPeer}
          onMarketIndexChange={setShowMarketIndex}
        />
      </Box>
      <Box sx={styles.chartContainer}>
        <AgCharts options={chartOptions} />
      </Box>
      <ChartLegend
        showForex={showForex}
        showHSI={showHSI}
        showPeer={showPeer}
        showMarketIndex={showMarketIndex}
      />
    </CardLayout>
  );
};

export default InsightsChart;
