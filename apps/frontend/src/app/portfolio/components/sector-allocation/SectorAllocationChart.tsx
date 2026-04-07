import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { useSectorAllocationChartStyles } from './SectorAllocationChart.styles';

interface SectorAllocationChartProps {
  data?: any[];
}

const SectorAllocationChart = ({ data }: SectorAllocationChartProps) => {
  const styles = useSectorAllocationChartStyles();

  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data)) {
      return [];
    }
    return data.map((item) => ({
      sector: item.sector,
      allocation: parseFloat(item.allocation_pct?.toString() ?? '0'),
    }));
  }, [data]);

  const chartOptions = useMemo<AgChartOptions>(() => {
    return {
      data: chartData,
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
            color: styles.calloutLabelColor,
            fontWeight: styles.sectorLabelFontWeight,
            fontFamily: styles.sectorLabelFontFamily,
            fontSize: styles.sectorLabelFontSize,
            formatter: (params) => `${params.value}%`,
          },
          legendItemKey: 'sector',
        },
      ],
      background: {
        fill: styles.backgroundColor,
      },
      height: styles.chartHeight,
      tooltip: {
        enabled: true,
      },
      legend: {
        enabled: true,
        item: {
          label: {
            color: styles.calloutLabelColor,
            fontFamily: styles.calloutLabelFontFamily,
            fontSize: styles.calloutLabelFontSize,
          },
        },
      },
    } as AgChartOptions;
  }, [styles, chartData]);

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;
