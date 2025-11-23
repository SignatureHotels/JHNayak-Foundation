import React from 'react';
import { Box, Typography } from '@mui/material';
import { VolatilityBenchmarkData } from '../../utils/types';
import { useBenchmarkBarStyles } from './BenchmarkBar.styles';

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
