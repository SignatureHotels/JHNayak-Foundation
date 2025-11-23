import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.5)),
      ...commonStyles.mt(3),
    },
    updateText: {
      color: alpha(themeColors.lightBlue, 0.5),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
      <Typography variant="body2" sx={styles.updateText}>
        {lastUpdated}
      </Typography>
    </Box>
  );
};

export default UpdateFooter;

