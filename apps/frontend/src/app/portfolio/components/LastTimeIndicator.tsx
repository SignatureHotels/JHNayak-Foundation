import { Box, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { themeColors } from '../../../theme/palette';

const useLastTimeIndicatorStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    dot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      backgroundColor: themeColors.green,
    },
  };
};

const LastTimeIndicator = () => {
  const styles = useLastTimeIndicatorStyles();
  return (
    <Box sx={styles.root}>
      <Box sx={styles.dot} />
      <Typography variant="subtitle2" color="greenText">
        Last 24 hours
      </Typography>
    </Box>
  );
};

export default LastTimeIndicator;
