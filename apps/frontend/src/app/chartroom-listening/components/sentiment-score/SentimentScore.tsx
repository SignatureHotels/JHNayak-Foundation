import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import SentimentChart from './SentimentChart';
import { useSentimentScoreStyles } from './SentimentScore.styles';

const SentimentScore = () => {
  const styles = useSentimentScoreStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.header}>
        <Typography sx={styles.title}>
          {COMPONENT_LABELS.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
        </Typography>
        <Typography sx={styles.rsiText}>RSI 14:62:56</Typography>
      </Box>
      <CardLayout variant="black" sx={styles.cardLayout}>
        <Box sx={styles.chartContainer}>
          <SentimentChart />
        </Box>
      </CardLayout>
      <Box sx={styles.content}>{/* Content will be added here */}</Box>
    </Box>
  );
};

export default SentimentScore;
