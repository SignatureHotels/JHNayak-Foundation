import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useColumnLabelsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    columnLabelsContainer: {
      display: 'grid',
      gridTemplateColumns: '80px repeat(4, 1fr)',
      gap: theme.spacing(0.5),
      ...commonStyles.mt(1),
    },
    emptyCell: {
      // Empty cell for alignment
    },
    columnLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  };
};

interface ColumnLabelsProps {
  labels: readonly string[];
}

const ColumnLabels: React.FC<ColumnLabelsProps> = ({ labels }) => {
  const styles = useColumnLabelsStyles();

  return (
    <Box sx={styles.columnLabelsContainer}>
      <Box sx={styles.emptyCell} />
      {labels.map((label) => (
        <Typography key={label} variant="body2" color="whiteText" sx={styles.columnLabel}>
          {label}
        </Typography>
      ))}
    </Box>
  );
};

export default ColumnLabels;

