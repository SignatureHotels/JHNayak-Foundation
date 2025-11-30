import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { useSectorAllocationChartStyles } from './SectorAllocationChart.styles';
import { usePortfolioSectorWiseAllocation } from '../../../../api-hooks/portfolio/usePortfolioSectorWiseAllocation';

const SectorAllocationChart = () => {
  const styles = useSectorAllocationChartStyles();
  const { data: sectorAllocationData } = usePortfolioSectorWiseAllocation(1);

  const chartData = useMemo(() => {
    return sectorAllocationData?.map((item) => ({
      sector: item.sector,
      allocation: parseFloat(item.allocation_pct?.toString() ?? '0'),
    }));
  }, [sectorAllocationData]);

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
    } as AgChartOptions;
  }, [styles, chartData]);

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;
