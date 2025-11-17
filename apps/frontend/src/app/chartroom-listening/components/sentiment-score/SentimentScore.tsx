import { Box, Typography } from '@mui/material';
import { useSentimentScoreStyles } from './SentimentScore.styles';
import { ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';

const SentimentScore = () => {
  const styles = useSentimentScoreStyles();

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${styles.borderColor}`}
      sx={styles.container}
    >
      <Box sx={styles.header}>
        <Typography sx={styles.title}>
          {ComponentLabels.CASUALITY_ANALYSIS_WITH_SENTIMENT_SCORE}
        </Typography>
      </Box>
      <Box sx={styles.chartContainer}>
        <Typography sx={styles.chartPlaceholder}>Sentiment Chart</Typography>
      </Box>
      <Box sx={styles.content}>{/* Content will be added here */}</Box>
    </CardLayout>
  );
};

export default SentimentScore;
