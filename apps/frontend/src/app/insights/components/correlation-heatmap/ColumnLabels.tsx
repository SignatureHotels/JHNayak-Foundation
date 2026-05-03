import React from 'react';
import { Box, Typography } from '@mui/material';
import { useColumnLabelsStyles } from './CorrelationHeatmap.styles';

interface ColumnLabelsProps {
  labels: readonly string[];
}

const ColumnLabels: React.FC<ColumnLabelsProps> = ({ labels }) => {
  const styles = useColumnLabelsStyles();

  return (
    <Box
      sx={{
        ...styles.columnLabelsContainer,
        gridTemplateColumns: (theme) =>
          `${theme.spacing(10)} repeat(${labels.length}, minmax(0, 1fr))`,
      }}
    >
      <Box sx={styles.emptyCell} />
      {labels.map((label) => (
        <Typography key={label} variant="body2" sx={styles.columnLabel} noWrap title={label}>
          {label}
        </Typography>
      ))}
    </Box>
  );
};

export default ColumnLabels;

