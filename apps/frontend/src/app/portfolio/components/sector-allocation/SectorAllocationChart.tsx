import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { sectorAllocationData } from '../../dummy-data/sector-allocation-data';
import { useSectorAllocationChartStyles } from './SectorAllocationChart.styles';

interface SectorAllocationChartProps {
  data?: typeof sectorAllocationData;
}

const SectorAllocationChart = ({ data = sectorAllocationData }: SectorAllocationChartProps) => {
  const styles = useSectorAllocationChartStyles();

  const chartOptions = useMemo<AgChartOptions>(() => {
    return {
      data: data,
      series: [
        {
          type: 'pie',
          angleKey: 'allocation',
          calloutLabelKey: 'sector',
          calloutLabel: {
            color: styles.calloutLabelColor,
            fontFamily: styles.calloutLabelFontFamily,
            fontSize: styles.calloutLabelFontSize,
          },
          sectorLabelKey: 'allocation',
          sectorLabel: {
            color: styles.sectorLabelColor,
            fontWeight: styles.sectorLabelFontWeight,
            fontFamily: styles.sectorLabelFontFamily,
            fontSize: styles.sectorLabelFontSize,
            formatter: (params) => `${params.value}`,
          },
        },
      ],
      background: {
        fill: styles.backgroundColor,
      },
      height: styles.chartHeight,
      tooltip: {},
    } as AgChartOptions;
  }, [styles]);

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;
