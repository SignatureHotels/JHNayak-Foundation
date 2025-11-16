import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import {
  CHART_COLORS,
  ComponentLabels,
  ChartConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface BarData {
  year: string;
  value: number;
  displayValue: string;
}

interface GrowthChartProps {
  title?: string;
}

const useGrowthChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      width: '100%',
    },
    title: {
      ...commonStyles.mb(2),
    },
    chartWrapper: {
      display: 'flex',
      position: 'relative',
      height: 300,
    },
    yAxis: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: theme.spacing(4),
      paddingRight: theme.spacing(1),
      height: '100%',
    },
    yAxisLabel: {
      fontSize: '12px',
    },
    chartContainer: {
      flex: 1,
      position: 'relative',
      height: '100%',
    },
    gridLines: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
    },
    gridLine: (position: number) => ({
      position: 'absolute',
      top: `${position}%`,
      left: 0,
      right: 0,
      height: '1px',
      backgroundColor: themeColors.grey3,
    }),
    barsContainer: {
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'flex-end',
      height: '100%',
      padding: theme.spacing(2, 1),
    },
    barWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      flex: 1,
      height: '100%',
      position: 'relative',
    },
    valueLabel: {
      position: 'absolute',
      fontWeight: 500,
      fontSize: '12px',
    },
    valueLabelPosition: (position: number) => ({
      top: `${position}%`,
    }),
    bar: (height: number) => ({
      width: '60%',
      height: `${height}%`,
      backgroundColor: CHART_COLORS.primary,
      borderRadius: theme.spacing(0.5, 0.5, 0, 0),
      marginTop: 'auto',
    }),
    yearLabel: {
      marginTop: theme.spacing(1),
      fontSize: '12px',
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
    displayValue: item.displayValue,
  }));

  return (
    <Box sx={styles.container}>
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
                    {item.displayValue}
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
