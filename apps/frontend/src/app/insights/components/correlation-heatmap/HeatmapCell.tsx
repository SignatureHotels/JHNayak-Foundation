import React from 'react';
import { Box, Typography } from '@mui/material';
import { formatNumber } from '../../../../utils';
import { useHeatmapCellStyles } from './CorrelationHeatmap.styles';

interface HeatmapCellProps {
  value: number | null;
  backgroundColor: string;
}

const HeatmapCell: React.FC<HeatmapCellProps> = ({
  value,
  backgroundColor,
}) => {
  const styles = useHeatmapCellStyles();

  return (
    <Box sx={styles.getCell(backgroundColor)}>
      {value !== null && (
        <Typography variant="body2" sx={styles.cellValue}>
          {formatNumber(value, 2)}
        </Typography>
      )}
    </Box>
  );
};

export default HeatmapCell;
