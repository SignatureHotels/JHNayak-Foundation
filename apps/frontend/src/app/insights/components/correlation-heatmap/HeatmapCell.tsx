import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useHeatmapCellStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cell: {
      aspectRatio: '1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.spacing(0.5),
      minHeight: '60px',
    },
    cellValue: {
      color: ComponentColors.TEXT_BLACK,
      fontSize: FontSizes.CURRENCY_VALUE,
      fontWeight: FontWeights.SEMIBOLD,
    },
  };
};

interface HeatmapCellProps {
  value: number | null;
  backgroundColor: string;
}

const HeatmapCell: React.FC<HeatmapCellProps> = ({ value, backgroundColor }) => {
  const styles = useHeatmapCellStyles();

  return (
    <Box
      sx={{
        ...styles.cell,
        backgroundColor,
      }}
    >
      {value !== null && (
        <Typography variant="body2" sx={styles.cellValue}>
          {value.toFixed(2)}
        </Typography>
      )}
    </Box>
  );
};

export default HeatmapCell;

