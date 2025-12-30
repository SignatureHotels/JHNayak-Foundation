import React from 'react';
import { Box, Typography } from '@mui/material';
import { VolatilityBenchmarkData } from '../../utils/types';
import { useBenchmarkBarStyles } from './VolatilityBenchmark.styles';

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

  // Format volatility as percentage for inner text
  const displayVolatility = `${(item.volatility * 100).toFixed(1)}%`;

  return (
    <Box sx={styles.barRow}>
      <Typography variant="body2" sx={styles.barLabel}>
        {item.name}
      </Typography>
      <Box sx={styles.barWrapper}>
        <Box sx={styles.barContainer}>
          {/* Teal volatility segment */}
          <Box sx={styles.getVolatilitySegment(volatilityPercent)}>
            <Typography
              variant="body2"
              className="volatility-value"
              sx={styles.volatilityText}
            >
              {displayVolatility}
            </Typography>
          </Box>
        </Box>
        {/* Multiplier placed after the bar properly - always rendered to keep widths consistent */}
        <Typography variant="body2" sx={styles.multiplierText}>
          {item.multiplier ? `${item.multiplier.toFixed(1)}X` : ''}
        </Typography>
      </Box>
    </Box>
  );
};

export default BenchmarkBar;
