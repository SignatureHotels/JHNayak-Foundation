import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import HeatmapCell from './HeatmapCell';

const useHeatmapRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    row: {
      display: 'grid',
      gridTemplateColumns: '80px repeat(4, 1fr)',
      gap: theme.spacing(0.5),
    },
    rowLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      ...commonStyles.paddingLeft(1),
    },
  };
};

interface HeatmapRowProps {
  rowLabel: string;
  columnLabels: readonly string[];
  getCellColor: (value: number | null) => string;
  getValue: (row: string, column: string) => number | null;
}

const HeatmapRow: React.FC<HeatmapRowProps> = ({
  rowLabel,
  columnLabels,
  getCellColor,
  getValue,
}) => {
  const styles = useHeatmapRowStyles();

  return (
    <Box sx={styles.row}>
      <Typography variant="body2" color="whiteText" sx={styles.rowLabel}>
        {rowLabel}
      </Typography>
      {columnLabels.map((colLabel) => {
        const value = getValue(rowLabel, colLabel);
        const cellColor = getCellColor(value);
        return (
          <HeatmapCell
            key={`${rowLabel}-${colLabel}`}
            value={value}
            backgroundColor={cellColor}
          />
        );
      })}
    </Box>
  );
};

export default HeatmapRow;

