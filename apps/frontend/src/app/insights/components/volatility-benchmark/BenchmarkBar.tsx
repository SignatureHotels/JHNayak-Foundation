import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { VolatilityBenchmarkData } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useBenchmarkBarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    barRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    barLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      minWidth: theme.spacing(12.5),
    },
    barContainer: {
      flex: 1,
      ...commonStyles.flexRowGap(0),
      height: theme.spacing(6.25),
      ...commonStyles.borderRadius(0.5),
      overflow: 'hidden',
    },
    volatilitySegment: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
    },
    remainingSegment: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative',
    },
    multiplierText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
  };
};

interface BenchmarkBarProps {
  item: VolatilityBenchmarkData;
}

// Calculate percentage for each bar
const getVolatilityPercentage = (volatility: number, max: number) => {
  return (volatility / max) * 100;
};

const BenchmarkBar: React.FC<BenchmarkBarProps> = ({ item }) => {
  const styles = useBenchmarkBarStyles();
  const volatilityPercent = getVolatilityPercentage(
    item.volatility,
    item.maxVolatility
  );
  const remainingPercent = 100 - volatilityPercent;

  return (
    <Box sx={styles.barRow}>
      <Typography variant="body2" sx={styles.barLabel}>
        {item.name}
      </Typography>
      <Box sx={styles.barContainer}>
        {/* Teal volatility segment */}
        <Box
          sx={{
            ...styles.volatilitySegment,
            width: `${volatilityPercent}%`,
          }}
        />
        {/* Grey remaining segment with multiplier */}
        <Box
          sx={{
            ...styles.remainingSegment,
            width: `${remainingPercent}%`,
          }}
        >
          {item.multiplier && (
            <Typography variant="body2" sx={styles.multiplierText}>
              {item.multiplier}X
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default BenchmarkBar;

