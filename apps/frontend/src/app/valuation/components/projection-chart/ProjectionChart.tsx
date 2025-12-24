
import { useState } from 'react';
import { Box, Typography, alpha, useTheme, CircularProgress, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { formatPercentage, formatCurrency } from '../../../../utils';
import { useProjectionChartStyles } from './ProjectionChart.styles';
import { EarningsProjectionResponse, CashFlowProjectionResponse } from '@ef-workspace/shared-utility';

interface ProjectionChartProps {
  data?: EarningsProjectionResponse | CashFlowProjectionResponse;
  isLoading?: boolean;
  targetReturn?: string | number;
}

const ProjectionChart = ({ data, isLoading, targetReturn }: ProjectionChartProps) => {
  const theme = useTheme();
  const styles = useProjectionChartStyles();
  const [viewMode, setViewMode] = useState<'price' | 'metric'>('price');

  // Determine available metric
  // Force update check
  const hasEps = data && 'eps_series' in data;
  // If we have data but it's not EPS, assume it is FCF (or check fcf_per_share_series_usd)
  const metricLabel = hasEps ? 'EPS' : 'FCF';

  // Transform API data for chart based on viewMode
  const chartData = data?.years?.map((year, index) => {
    let yValue = 0;
    if (viewMode === 'price') {
      yValue = data.price_series_usd[index] ?? 0;
    } else {
      if (hasEps) {
        yValue = (data as EarningsProjectionResponse).eps_series[index] ?? 0;
      } else if (data && 'fcf_per_share_series_usd' in data) {
        yValue = (data as CashFlowProjectionResponse).fcf_per_share_series_usd[index] ?? 0;
      }
    }
    return {
      x: year,
      y: yValue
    };
  }) || [];

  const handleViewChange = (
    event: React.MouseEvent<HTMLElement>,
    newView: 'price' | 'metric' | null,
  ) => {
    if (newView !== null) {
      setViewMode(newView);
    }
  };

  const chartOptions: AgCartesianChartOptions = {
    data: chartData,
    series: [
      {
        type: 'area',
        xKey: 'x',
        yKey: 'y',
        yName: viewMode === 'price' ? 'Price' : metricLabel,
        showInLegend: false,
        fill: alpha(themeColors.white, 0.1),
        fillOpacity: 1,
        stroke: undefined,
        marker: {
          enabled: false,
        },
      },
      {
        type: 'line',
        xKey: 'x',
        yKey: 'y',
        yName: viewMode === 'price' ? 'Price' : metricLabel,
        stroke: themeColors.green,
        strokeWidth: 2,
        marker: {
          enabled: true,
          fill: themeColors.green,
          stroke: themeColors.green,
          size: 8,
        },
      },
    ],
    background: {
      fill: themeColors.black,
    },
    height: 400,
    theme: 'ag-material-dark',
    axes: [
      {
        type: 'category',
        position: 'bottom',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: parseFloat(theme.typography.body2.fontSize?.toString() || '14'),
        },
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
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
          color: alpha(themeColors.white, 0.7),
          fontSize: parseFloat(theme.typography.body2.fontSize?.toString() || '14'),
          formatter: (params: { value: number }) => {
            // Show decimals for small values to avoid duplicate integer labels (e.g. -0, -0)
            const decimals = Math.abs(params.value) < 5 ? 2 : 0;
            return formatCurrency(params.value, decimals);
          },
        },
        nice: true,
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
              lineDash: [4, 4],
            },
          ],
        },
      },
    ],
    padding: {
      top: 10,
      right: 12,
      bottom: 5,
      left: 5,
    },
    animation: {
      duration: 1000,
      enabled: true,
    },
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="h4" sx={styles.title}>
            {COMPONENT_LABELS.FIVE_YEAR_PROJECTION}
          </Typography>
          <Typography variant="body2" sx={styles.subtitle}>
            {COMPONENT_LABELS.CALCULATION_RESULTS}
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewChange}
          size="small"
          sx={{
            backgroundColor: alpha(themeColors.white, 0.05),
            '& .MuiToggleButton-root': {
              color: alpha(themeColors.white, 0.5),
              borderColor: alpha(themeColors.white, 0.1),
              padding: '4px 12px',
              fontSize: '0.75rem',
              '&.Mui-selected': {
                color: themeColors.white,
                backgroundColor: alpha(themeColors.green, 0.2),
                '&:hover': {
                  backgroundColor: alpha(themeColors.green, 0.3),
                }
              },
              '&:hover': {
                backgroundColor: alpha(themeColors.white, 0.1),
              }
            },
          }}
        >
          <ToggleButton value="price">Price</ToggleButton>
          <ToggleButton value="metric">{metricLabel}</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={styles.metricsContainer}>
        <Box sx={styles.metric}>
          <Typography variant="body2" sx={styles.metricLabel}>
            {COMPONENT_LABELS.RETURN_FROM_TODAYS_PRICE}
          </Typography>
          <Typography variant="body1" sx={styles.metricValue}>
            {isLoading
              ? 'Loading...'
              : data?.summary?.cagr_from_today !== undefined && data?.summary?.cagr_from_today !== null
                ? formatPercentage(data.summary.cagr_from_today * 100, 2)
                : '-'}
          </Typography>
        </Box>
        <Box sx={styles.metric}>
          <Typography variant="body2" sx={styles.metricLabel}>
            {`Entry Price for ${targetReturn || '30'}% Return`}
          </Typography>
          <Typography variant="body1" sx={styles.metricValue}>
            {isLoading
              ? 'Loading...'
              : data?.summary?.entry_price_for_target_return
                ? formatCurrency(data.summary.entry_price_for_target_return, 2)
                : '-'}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.chartContainer}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
            <CircularProgress />
          </Box>
        ) : (
          <AgCharts options={chartOptions} />
        )}
      </Box>
    </CardLayout>
  );
};

export default ProjectionChart;
