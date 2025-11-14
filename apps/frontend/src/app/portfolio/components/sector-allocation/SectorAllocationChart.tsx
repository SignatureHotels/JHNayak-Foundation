import {
  AgChartOptions,
  AgPieSeriesTooltipRendererParams,
} from 'ag-charts-community';
import { AgCharts, AgChartProps } from 'ag-charts-react';
import { useState } from 'react';
import { sectorAllocationData } from '../../dummy-data/sector-allocation-data';
import { themeColors } from '../../../../theme/palette';
import { Box, Typography } from '@mui/material';
import { SectorAllocationData } from '../../utils/types';

const SectorAllocationChart = () => {
  const [options] = useState<AgChartOptions>({
    data: sectorAllocationData,
    series: [
      {
        type: 'pie',
        angleKey: 'allocation',
        calloutLabelKey: 'sector',
        calloutLabel: {
          color: themeColors.white,
        },
        sectorLabelKey: 'allocation',
        sectorLabel: {
          color: themeColors.black,
          fontWeight: 'normal',
          formatter: (params) => `${params.value}`,
        },
      },
    ],
    background: {
      fill: themeColors.black,
    },
    height: 430,
    tooltip: {},
  });
  return <AgCharts options={options} />;
};

export default SectorAllocationChart;
