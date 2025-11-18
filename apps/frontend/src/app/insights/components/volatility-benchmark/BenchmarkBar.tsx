import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { VolatilityBenchmarkData } from '../../utils/types';
import { ComponentColors, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useBenchmarkBarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    barRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    barLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      minWidth: '100px',
    },
    barContainer: {
      flex: 1,
      display: 'flex',
      flexDirection: 'row',
      height: '50px',
      borderRadius: theme.spacing(0.5),
      overflow: 'hidden',
    },
    volatilitySegment: {
      ...commonStyles.backgroundColor(ComponentColors.PRICE_GREEN),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    remainingSegment: {
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    multiplierText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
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
      <Typography variant="body2" color="whiteText" sx={styles.barLabel}>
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
            <Typography variant="body2" color="whiteText" sx={styles.multiplierText}>
              {item.multiplier}X
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default BenchmarkBar;

