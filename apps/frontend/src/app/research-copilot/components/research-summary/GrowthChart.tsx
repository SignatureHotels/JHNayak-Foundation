import React from 'react';
import { Box, Typography } from '@mui/material';
import { researchSummaryData } from '../../dummy-data/research-data';
import { COMPONENT_LABELS, CHART_CONFIG } from '../../utils/constants';
import { formatNumber } from '../../../../utils';
import { useGrowthChartStyles } from './ResearchSummary.styles';
import { useCompanyGrowthHistory } from '../../../../api-hooks/research-copilot/useCompanyGrowthHistory';

interface BarData {
  year: string;
  value: number;
}

interface GrowthChartProps {
  stockId: number;
  title?: string;
}

const GrowthChart: React.FC<GrowthChartProps> = ({
  stockId,
  title = COMPONENT_LABELS.GROWTH_PER_YEAR,
}) => {
  const styles = useGrowthChartStyles();
  const maxValue = CHART_CONFIG.BARCHART.MAX_VALUE;
  const yAxisLabels = CHART_CONFIG.BARCHART.Y_AXIS_LABELS;

  const { data: growthHistory } = useCompanyGrowthHistory(stockId);

  // Transform data to match BarData interface
  const barData: BarData[] = growthHistory?.length
    ? growthHistory.map((item) => ({
      year: item.fiscal_year || '',
      value: item.growth_value || 0, // Assuming this is the main metric (revenue/profit)
    }))
      // Sort by year just in case
      .sort((a, b) => (a.year || '').localeCompare(b.year || ''))
    : researchSummaryData.growthData.map((item) => ({
      year: item.year,
      value: item.value,
    }));

  return (
    <Box sx={styles.container}>
      <Typography variant="h5" sx={[styles.title, styles.titleText]}>
        {title}
      </Typography>
      <Box sx={styles.chartWrapper}>
        <Box sx={styles.yAxis}>
          {yAxisLabels.map((label) => (
            <Typography
              key={label}
              variant="caption"
              sx={styles.yAxisLabel}
            >
              {label}
            </Typography>
          ))}
        </Box>
        <Box sx={styles.chartContainer}>
          <Box sx={styles.gridLines}>
            {yAxisLabels.map((label) => {
              const position = ((maxValue - label) / maxValue) * 100;
              return <Box key={label} sx={styles.getGridLine(position)} />;
            })}
          </Box>
          <Box sx={styles.barsContainer}>
            {barData.map((item, index) => {
              const height = (item.value / maxValue) * 100;
              const labelPosition = 100 - height;
              return (
                <Box key={index} sx={styles.barWrapper}>
                  <Typography
                    variant="caption"
                    sx={[
                      styles.valueLabel,
                      styles.getValueLabelPosition(labelPosition),
                    ]}
                  >
                    {formatNumber(item.value)}M
                  </Typography>
                  <Box sx={styles.getBar(height)} />
                  <Typography
                    variant="caption"
                    sx={styles.yearLabel}
                  >
                    {item.year}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default GrowthChart;
