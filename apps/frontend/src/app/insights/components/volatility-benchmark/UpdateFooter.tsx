import React from 'react';
import { Box, Typography } from '@mui/material';
import { useUpdateFooterStyles } from './VolatilityBenchmark.styles';

interface UpdateFooterProps {
  lastUpdated: string;
}

const UpdateFooter: React.FC<UpdateFooterProps> = ({ lastUpdated }) => {
  const styles = useUpdateFooterStyles();

  return (
    <Box sx={styles.footer}>
      <Box sx={styles.updateIndicator} />
      <Typography variant="body2" sx={styles.updateText}>
        {lastUpdated}
      </Typography>
    </Box>
  );
};

export default UpdateFooter;

