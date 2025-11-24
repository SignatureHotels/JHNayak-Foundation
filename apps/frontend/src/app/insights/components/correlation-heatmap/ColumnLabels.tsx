import React from 'react';
import { Box, Typography } from '@mui/material';
import { useColumnLabelsStyles } from './CorrelationHeatmap.styles';

interface ColumnLabelsProps {
  labels: readonly string[];
}

const ColumnLabels: React.FC<ColumnLabelsProps> = ({ labels }) => {
  const styles = useColumnLabelsStyles();

  return (
    <Box sx={styles.columnLabelsContainer}>
      <Box sx={styles.emptyCell} />
      {labels.map((label) => (
        <Typography key={label} variant="body2" sx={styles.columnLabel}>
          {label}
        </Typography>
      ))}
    </Box>
  );
};

export default ColumnLabels;

