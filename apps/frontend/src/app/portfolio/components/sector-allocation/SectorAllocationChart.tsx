import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { useSectorAllocationChartStyles } from './SectorAllocationChart.styles';
import { usePortfolioSectorWiseAllocation } from '../../../../api-hooks/portfolio/usePortfolioSectorWiseAllocation';
import { LoadingFallbackComponents } from '../../../../components';
import { Box, Typography } from '@mui/material';

const SectorAllocationChart = () => {
  const styles = useSectorAllocationChartStyles();
  const {
    data: sectorAllocationData,
    isLoading,
    error,
  } = usePortfolioSectorWiseAllocation(1);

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

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: styles.chartHeight,
        }}
      >
        <Typography variant="body2" color="error">
          Failed to load sector allocation data
        </Typography>
      </Box>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: styles.chartHeight,
        }}
      >
        <Typography variant="body2" color="textSecondary">
          No sector allocation data available
        </Typography>
      </Box>
    );
  }

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;
