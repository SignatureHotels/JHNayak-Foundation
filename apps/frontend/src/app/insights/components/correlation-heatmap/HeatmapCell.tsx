import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatNumber } from '../../../../utils';

const useHeatmapCellStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cell: {
      aspectRatio: '1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.borderRadius(0.5),
      minHeight: theme.spacing(7.5),
    },
    cellValue: {
      color: themeColors.black,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.h6.fontWeight || 600,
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
          {formatNumber(value, 2)}
        </Typography>
      )}
    </Box>
  );
};

export default HeatmapCell;

