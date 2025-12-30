import React from 'react';
import { Box, Typography, alpha } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { formatNumber } from '../../../../utils';
import { useGrowthChartStyles } from './ResearchSummary.styles';
import { useCompanyGrowthHistory } from '../../../../api-hooks/research-copilot/useCompanyGrowthHistory';

interface BarData {
  year: string;
  value: number;
}

interface GrowthChartProps {
  stockId: number;
  mode?: 'global' | 'stock';
  title?: string;
  revenueGrowth?: Array<{
    label: string;
    fiscal_year: number;
    growth_usd: number;
    growth_million: number;
  }>;
}

const GrowthChart: React.FC<GrowthChartProps> = ({
  stockId,
  mode = 'stock',
  title = COMPONENT_LABELS.GROWTH_PER_YEAR,
  revenueGrowth,
}) => {
  const styles = useGrowthChartStyles();

  const { data: growthHistory } = useCompanyGrowthHistory(stockId, !revenueGrowth);

  // Transform data to match BarData interface
  let barData: BarData[] = [];

  if (revenueGrowth && revenueGrowth.length > 0) {
    barData = revenueGrowth.map((item) => ({
      year: String(item.fiscal_year),
      value: item.growth_million,
    }));
  } else if (growthHistory?.length) {
    barData = growthHistory.map((item) => ({
      year: item.fiscal_year || '',
      value: item.growth_value || 0,
    }));
  }

  // If no real data, don't render anything
  if (barData.length === 0) {
    return null;
  }

  // Sort by year just in case
  barData.sort((a, b) => (a.year || '').localeCompare(b.year || ''));

  // Dynamic Scaling with Negative Support
  const values = barData.map(d => d.value);
  if (values.length === 0) values.push(0, 40);

  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);

  let chartMin: number;
  let chartMax: number;

  if (rawMin >= 0) {
    // Only positive values: Start from 0, add 15% padding to the top
    chartMin = 0;
    chartMax = Math.max(0.1, rawMax) * 1.15;
  } else if (rawMax <= 0) {
    // Only negative values: End at 0, add 15% padding to the bottom
    chartMax = 0;
    chartMin = Math.min(-0.1, rawMin) * 1.15;
  } else {
    // Mixed values: Add padding to both sides
    const padding = (rawMax - rawMin) * 0.15 || 5;
    chartMin = rawMin - padding;
    chartMax = rawMax + padding;
  }

  const range = chartMax - chartMin;

  // Generate 5 nice labels across the range
  const yAxisLabels = Array.from({ length: 5 }, (_, i) => {
    const val = chartMax - (i * (range / 4));
    return Math.round(val);
  });

  // Calculate zero baseline position from top (%)
  const zeroPos = ((chartMax - 0) / range) * 100;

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
              const position = ((chartMax - label) / range) * 100;
              return <Box key={label} sx={styles.getGridLine(position)} />;
            })}
            {/* Bold baseline if zero is in range but not a label */}
            <Box sx={[styles.getGridLine(zeroPos), { borderTop: `1px solid ${alpha('#fff', 0.4)}`, zIndex: 1 }]} />
          </Box>
          <Box sx={styles.barsContainer}>
            {barData.map((item, index) => {
              const valPos = ((chartMax - item.value) / range) * 100;
              const isPositive = item.value >= 0;

              const height = Math.max(2, Math.abs(zeroPos - valPos)); // Min 2% visibility
              const top = isPositive ? valPos : zeroPos;

              return (
                <Box key={index} sx={[styles.barWrapper, { justifyContent: 'flex-start' }]}>
                  {/* Floating Value Label */}
                  <Typography
                    variant="caption"
                    sx={[
                      styles.valueLabel,
                      {
                        top: isPositive ? `calc(${valPos}% - 22px)` : `calc(${valPos}% + 2px)`,
                        bottom: 'auto'
                      }
                    ]}
                  >
                    {formatNumber(item.value)}M
                  </Typography>

                  {/* The Bar */}
                  <Box sx={[
                    styles.getBar(height),
                    {
                      position: 'absolute',
                      top: `${top}%`,
                      height: `${height}%`,
                      // Rounded corners based on direction
                      borderTopLeftRadius: isPositive ? 4 : 0,
                      borderTopRightRadius: isPositive ? 4 : 0,
                      borderBottomLeftRadius: isPositive ? 0 : 4,
                      borderBottomRightRadius: isPositive ? 0 : 4,
                    }
                  ]} />

                  {/* Year Label - Always at bottom */}
                  <Typography
                    variant="caption"
                    sx={[styles.yearLabel, { position: 'absolute', bottom: -25 }]}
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
