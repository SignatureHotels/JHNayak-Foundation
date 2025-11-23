import { AgCharts } from 'ag-charts-react';
import { portfolioValueData } from '../../dummy-data/portfolio-value-data';
import { useState, useMemo } from 'react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { Period } from '../../utils/types';
import { Box, Button, ButtonGroup } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const usePortfolioValueChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    buttonGroupContainer: {
      ...commonStyles.mt(3),
    },
    chartHeight: 430,
    portfolioStrokeColor: themeColors.green,
    portfolioMarkerFill: themeColors.green,
    eventFill: themeColors.warning,
    backgroundColor: themeColors.black,
  };
};

const PortfolioValueChart = () => {
  const styles = usePortfolioValueChartStyles();
  const [activePeriod, setActivePeriod] = useState<Period>('1Y');

  const chartData = portfolioValueData[activePeriod].chartData;
  const eventData = chartData.filter((d) => d.event);

  const chartOptions = useMemo<AgCartesianChartOptions>(() => {
    return {
      data: chartData,
      series: [
        {
          type: 'line',
          xKey: 'x',
          yKey: 'benchmark',
          yName: 'Benchmark',
          marker: {
            enabled: false,
          },
        },
        {
          type: 'line',
          xKey: 'x',
          yKey: 'y',
          yName: 'Portfolio',
          stroke: styles.portfolioStrokeColor,
          marker: {
            fill: styles.portfolioMarkerFill,
          },
        },
        {
          type: 'scatter',
          xKey: 'x',
          yKey: 'y',
          yName: 'Events',
          data: eventData,
          stroke: undefined,
          size: 12,
          fill: styles.eventFill,
        },
      ],
      background: {
        fill: styles.backgroundColor,
      },
      height: styles.chartHeight,
      theme: 'ag-material-dark',
      animation: {
        duration: 1000,
        enabled: true,
      },
    };
  }, [chartData, eventData, styles]);

  const handlePeriodChange = (period: Period) => {
    setActivePeriod(period);
  };

  return (
    <Box sx={styles.root}>
      <AgCharts options={chartOptions} />
      <Box sx={styles.buttonGroupContainer}>
        <ButtonGroup variant="outlined" aria-label="Basic button group">
          {(Object.keys(portfolioValueData) as Period[]).map((period) => (
            <Button
              key={period}
              onClick={() => handlePeriodChange(period)}
              variant={activePeriod === period ? 'contained' : 'outlined'}
            >
              {period}
            </Button>
          ))}
        </ButtonGroup>
      </Box>
    </Box>
  );
};

export default PortfolioValueChart;
