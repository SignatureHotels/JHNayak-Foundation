import { Box, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useSentimentChartStyles } from './SentimentScore.styles';
import type { SessionSentimentOverlay } from './hooks/useSentimentChartData';

interface ChartLegendProps {
  isAnimating: boolean;
  legendPosition?: 'bottom' | 'top-right' | 'none';
  sessionSentimentOverlay?: SessionSentimentOverlay;
  showSessionSentimentLegend?: boolean;
}

const ChartLegend = ({
  isAnimating,
  legendPosition = 'bottom',
  sessionSentimentOverlay = ['overall'],
  showSessionSentimentLegend = false,
}: ChartLegendProps) => {
  const styles = useSentimentChartStyles();

  if (legendPosition === 'none') {
    return null;
  }

  if (legendPosition === 'bottom') {
    return (
      <Box
        sx={{
          ...styles.legend,
          opacity: isAnimating ? 0 : 1,
          transform: isAnimating ? 'translateY(10px)' : 'translateY(0)',
          transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
          transitionDelay: '2.5s',
        }}
      >
        {sessionSentimentOverlay.includes('overall') || sessionSentimentOverlay.includes('all') ? (
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendLine(themeColors.lightBlue, false)} />
            <Box sx={styles.legendText}>Sentiment Score</Box>
          </Box>
        ) : null}
        {(sessionSentimentOverlay.includes('premarket') || sessionSentimentOverlay.includes('all')) ? (
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendLine(themeColors.warning, true)} />
            <Typography variant="body2" component="div" sx={styles.legendText}>
              Pre Market
            </Typography>
          </Box>
        ) : null}
        {(sessionSentimentOverlay.includes('postmarket') || sessionSentimentOverlay.includes('all')) ? (
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendLine(themeColors.primaryButtonText, true)} />
            <Typography variant="body2" component="div" sx={styles.legendText}>
              Post Market
            </Typography>
          </Box>
        ) : null}
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.white, false)} />
          <Box sx={styles.legendText}>Stock Price</Box>
        </Box>

      </Box>
    );
  }

  return null;
};

export default ChartLegend;
