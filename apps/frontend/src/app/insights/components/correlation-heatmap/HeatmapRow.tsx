import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import HeatmapCell from './HeatmapCell';

const useHeatmapRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    row: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(4, 1fr)`,
      gap: theme.spacing(0.5),
    },
    rowLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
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
      <Typography variant="body2" sx={styles.rowLabel}>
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

