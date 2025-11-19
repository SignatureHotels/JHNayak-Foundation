import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { ComponentColors, FontSizes, FontWeights } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useUpdateFooterStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    footer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-end',
    },
    updateIndicator: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      ...commonStyles.backgroundColor(ComponentColors.ACCENT_BLUE),
      ...commonStyles.mt(3),
    },
    updateText: {
      color: ComponentColors.ACCENT_BLUE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      ...commonStyles.mt(3),
    },
  };
};

interface UpdateFooterProps {
  lastUpdated: string;
}

const UpdateFooter: React.FC<UpdateFooterProps> = ({ lastUpdated }) => {
  const styles = useUpdateFooterStyles();

  return (
    <Box sx={styles.footer}>
      <Box sx={styles.updateIndicator} />
      <Typography variant="body2" color="whiteText" sx={styles.updateText}>
        {lastUpdated}
      </Typography>
    </Box>
  );
};

export default UpdateFooter;

