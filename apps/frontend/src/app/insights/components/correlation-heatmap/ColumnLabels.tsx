import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

const useColumnLabelsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    columnLabelsContainer: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(4, 1fr)`,
      gap: theme.spacing(0.5),
      ...commonStyles.mt(1),
    },
    emptyCell: {
      // Empty cell for alignment
    },
    columnLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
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
        <Typography key={label} variant="body2" sx={styles.columnLabel}>
          {label}
        </Typography>
      ))}
    </Box>
  );
};

export default ColumnLabels;

