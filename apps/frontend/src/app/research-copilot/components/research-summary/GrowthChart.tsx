import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import { ComponentLabels, ChartConfig, CHART_COLORS } from '../../utils/constants';

interface BarData {
  year: string;
  value: number;
}

interface GrowthChartProps {
  title?: string;
}

const useGrowthChartStyles = () => {
  const theme = useTheme();
  return {
    container: {
      marginTop: theme.spacing(3),
    },
    title: {
      marginBottom: theme.spacing(2),
    },
    chartWrapper: {
      display: 'flex',
      gap: theme.spacing(1.5),
      alignItems: 'flex-end',
      width: 'fit-content',
      maxWidth: '70%',
    },
    yAxis: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '200px',
      paddingBottom: theme.spacing(3),
      minWidth: theme.spacing(4),
    },
    yAxisLabel: {
      color: themeColors.white,
    },
    chartContainer: {
      position: 'relative',
      height: '200px',
      padding: theme.spacing(2, 0),
      width: 'auto',
      minWidth: '300px',
    },
    gridLines: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
    },
    gridLine: (position: number) => ({
      position: 'absolute',
      top: `${position}%`,
      left: 0,
      right: 0,
      height: '1px',
      borderTop: '1px dashed rgba(255, 255, 255, 0.2)',
    }),
    barsContainer: {
      position: 'relative',
      display: 'flex',
      alignItems: 'flex-end',
      gap: theme.spacing(2.5),
      height: '100%',
      width: '100%',
      zIndex: 1,
    },
    barWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      height: '100%',
      justifyContent: 'flex-end',
      width: '60px',
      position: 'relative',
    },
    bar: (height: number) => ({
      width: '100%',
      height: `${height}%`,
      backgroundColor: CHART_COLORS.primary,
      borderRadius: theme.spacing(0.5, 0.5, 0, 0),
      minHeight: '20px',
      transition: 'height 0.3s ease',
    }),
    valueLabel: {
      color: themeColors.white,
      position: 'absolute',
      marginBottom: theme.spacing(0.5),
      whiteSpace: 'nowrap',
    },
    valueLabelPosition: (labelPosition: number) => ({
      bottom: `${labelPosition}%`,
    }),
    yearLabel: {
      marginTop: theme.spacing(0.5),
      color: themeColors.white,
    },
  };
};

const GrowthChart: React.FC<GrowthChartProps> = ({
  title = ComponentLabels.GROWTH_PER_YEAR,
}) => {
  const styles = useGrowthChartStyles();
  const { growthData } = researchSummaryData;
  const maxValue = ChartConfig.BARCHART.MAX_VALUE;
  const yAxisLabels = ChartConfig.BARCHART.Y_AXIS_LABELS;

  // Transform data to match BarData interface
  const barData: BarData[] = growthData.map((item) => ({
    year: item.year,
    value: item.value,
  }));

  return (
    <Box sx={styles.container}>
      <Typography variant="h5" color="whiteText" sx={styles.title}>
        {title}
      </Typography>
      <Box sx={styles.chartWrapper}>
        <Box sx={styles.yAxis}>
          {yAxisLabels.map((label) => (
            <Typography
              key={label}
              variant="caption"
              color="whiteText"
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
              return <Box key={label} sx={styles.gridLine(position)} />;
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
                    color="whiteText"
                    sx={[
                      styles.valueLabel,
                      styles.valueLabelPosition(labelPosition),
                    ]}
                  >
                    {item.value}M
                  </Typography>
                  <Box sx={styles.bar(height)} />
                  <Typography
                    variant="caption"
                    color="whiteText"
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
