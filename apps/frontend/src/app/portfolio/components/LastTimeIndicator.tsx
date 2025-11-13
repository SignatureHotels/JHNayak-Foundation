import { Box, Typography, useTheme } from '@mui/material';

const useLastTimeIndicatorStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    dot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      backgroundColor: theme.palette.greenText.main,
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
