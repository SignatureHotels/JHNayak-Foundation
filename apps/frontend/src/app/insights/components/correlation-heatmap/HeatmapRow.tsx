import React from 'react';
import { Box, Typography } from '@mui/material';
import { HeatmapCell } from './';
import { useHeatmapRowStyles } from './CorrelationHeatmap.styles';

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
    <Box
      sx={{
        ...styles.row,
        gridTemplateColumns: (theme) =>
          `${theme.spacing(10)} repeat(${columnLabels.length}, minmax(0, 1fr))`,
      }}
    >
      <Typography variant="body2" sx={styles.rowLabel} noWrap title={rowLabel}>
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

