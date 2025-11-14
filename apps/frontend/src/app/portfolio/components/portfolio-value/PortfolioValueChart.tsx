import { AgCharts } from 'ag-charts-react';
import { portfolioValueData } from '../../dummy-data/portfolio-value-data';
import { useState } from 'react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { Period } from '../../utils/types';
import { Box, Button, ButtonGroup } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

const PortfolioValueChart = () => {
  const [activePeriod, setActivePeriod] = useState<Period>('1Y');

  const chartData = portfolioValueData[activePeriod].chartData;
  const eventData = chartData.filter((d) => d.event);

  const options: AgCartesianChartOptions = {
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
        stroke: themeColors.green,
        marker: {
          fill: themeColors.green,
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
        fill: themeColors.warning,
      },
    ],
    background: {
      fill: themeColors.black,
    },
    height: 430,
    theme: 'ag-material-dark',
    animation: {
      duration: 1000,
      enabled: true,
    },
  };

  const handlePeriodChange = (period: Period) => {
    setActivePeriod(period);
  };

  return (
    <Box>
      <AgCharts options={options} />
      <Box mt={3}>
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
