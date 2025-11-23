import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { researchSummaryData } from '../../dummy-data/research-data';
import { COMPONENT_LABELS, CHART_CONFIG, CHART_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { formatNumber } from '../../../../utils';

interface BarData {
  year: string;
  value: number;
}

interface GrowthChartProps {
  title?: string;
}

const useGrowthChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.mt(3),
    },
    title: {
      ...commonStyles.mb(2),
    },
    chartWrapper: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignEnd,
      width: 'fit-content',
      maxWidth: '70%',
    },
    yAxis: {
      ...commonStyles.flexColumnGap(0),
      justifyContent: 'space-between',
      height: '200px',
      ...commonStyles.paddingBottom(3),
      minWidth: theme.spacing(4),
    },
    yAxisLabel: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
    },
    chartContainer: {
      position: 'relative' as const,
      height: '200px',
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(0),
      width: 'auto',
      minWidth: '300px',
    },
    gridLines: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
    },
    gridLine: (position: number) => ({
      position: 'absolute' as const,
      top: `${position}%`,
      left: 0,
      right: 0,
      height: '1px',
      borderTop: `1px dashed ${alpha(themeColors.white, 0.2)}`,
    }),
    barsContainer: {
      position: 'relative' as const,
      ...commonStyles.flexRowGap(2.5),
      ...commonStyles.flexAlignEnd,
      height: '100%',
      width: '100%',
      zIndex: 1,
    },
    barWrapper: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      height: '100%',
      justifyContent: 'flex-end',
      width: '60px',
      position: 'relative' as const,
    },
    bar: (height: number) => ({
      width: '100%',
      height: `${height}%`,
      ...commonStyles.backgroundColor(CHART_COLORS.primary),
      ...commonStyles.borderRadius(0.5),
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      minHeight: '20px',
      transition: 'height 0.3s ease',
    }),
    valueLabel: {
      color: themeColors.white,
      position: 'absolute' as const,
      ...commonStyles.mb(0.5),
      whiteSpace: 'nowrap' as const,
      fontSize: '10px',
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
    },
    valueLabelPosition: (labelPosition: number) => ({
      bottom: `${labelPosition}%`,
    }),
    yearLabel: {
      ...commonStyles.mt(0.5),
      color: themeColors.white,
      fontSize: '10px',
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
    },
    titleText: {
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
      color: themeColors.white,
    },
  };
};

const GrowthChart: React.FC<GrowthChartProps> = ({
  title = COMPONENT_LABELS.GROWTH_PER_YEAR,
}) => {
  const styles = useGrowthChartStyles();
  const { growthData } = researchSummaryData;
  const maxValue = CHART_CONFIG.BARCHART.MAX_VALUE;
  const yAxisLabels = CHART_CONFIG.BARCHART.Y_AXIS_LABELS;

  // Transform data to match BarData interface
  const barData: BarData[] = growthData.map((item) => ({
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
                    sx={[
                      styles.valueLabel,
                      styles.valueLabelPosition(labelPosition),
                    ]}
                  >
                    {formatNumber(item.value)}M
                  </Typography>
                  <Box sx={styles.bar(height)} />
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
