import { Box } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useSentimentChartStyles } from './SentimentScore.styles';

interface ChartLegendProps {
  isAnimating: boolean;
  legendPosition?: 'bottom' | 'top-right' | 'none';
}

const ChartLegend = ({
  isAnimating,
  legendPosition = 'bottom',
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
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.lightBlue, false)} />
          <Box sx={styles.legendText}>Sentiment Score</Box>
        </Box>
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.white, false)} />
          <Box sx={styles.legendText}>Stock Price</Box>
        </Box>
        <Box sx={styles.legendItem}>
          <Box sx={styles.getLegendLine(themeColors.green, false)} />
          <Box sx={styles.legendText}>Comments</Box>
        </Box>
      </Box>
    );
  }

  return null;
};

export default ChartLegend;
