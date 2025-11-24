import { Box, Typography } from '@mui/material';
import { useLastTimeIndicatorStyles } from './LastTimeIndicator.styles';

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
