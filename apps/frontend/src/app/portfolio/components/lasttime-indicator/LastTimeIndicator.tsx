import { Box, Typography } from '@mui/material';
import { useLastTimeIndicatorStyles } from './LastTimeIndicator.styles';

interface LastTimeIndicatorProps {
  lastUpdated?: string;
}

const getTimeAgo = (dateStr?: string) => {
  if (!dateStr) return 'Last 24 hours';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `Last ${diffMins} mins`;
  if (diffHrs < 24) return `Last ${diffHrs} hours`;

  const diffDays = Math.floor(diffHrs / 24);
  return `Last ${diffDays} days`;
};

const LastTimeIndicator = ({ lastUpdated }: LastTimeIndicatorProps) => {
  const styles = useLastTimeIndicatorStyles();
  const timeLabel = getTimeAgo(lastUpdated);

  return (
    <Box sx={styles.root}>
      <Box sx={styles.dot} />
      <Typography variant="subtitle2" color="greenText">
        {timeLabel}
      </Typography>
    </Box>
  );
};

export default LastTimeIndicator;
