import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { useSectorAllocationChartStyles } from './SectorAllocationChart.styles';
import { usePortfolioSectorWiseAllocation } from '../../../../api-hooks/portfolio/usePortfolioSectorWiseAllocation';
import { LoadingFallbackComponents } from '../../../../components';
import { Box, Typography } from '@mui/material';

import { useUserSectorWiseAllocation } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface SectorAllocationChartProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const SectorAllocationChart = ({ viewMode = 'market', portfolioId = 0, activeCountry }: SectorAllocationChartProps) => {
  const styles = useSectorAllocationChartStyles();
  
  const portfolioAllocationQuery = usePortfolioSectorWiseAllocation(portfolioId, { enabled: viewMode === 'portfolio' });
  const userAllocationQuery = useUserSectorWiseAllocation(activeCountry, { enabled: viewMode === 'market' });

  const {
    data: sectorAllocationData,
    isLoading,
    error,
  } = viewMode === 'portfolio' ? portfolioAllocationQuery : userAllocationQuery;

  const chartData = useMemo(() => {
    if (!sectorAllocationData || !Array.isArray(sectorAllocationData)) {
      return [];
    }
    return sectorAllocationData.map((item) => ({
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

  if (isLoading) {
    return <LoadingFallbackComponents minHeight={styles.chartHeight} />;
  }

  if (error || (!isLoading && chartData.length === 0)) {
    return (
      <Box sx={styles.emptyContainer}>
        <Typography variant="body2" color="textSecondary">
          No sector allocation data present
        </Typography>
      </Box>
    );
  }

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;
