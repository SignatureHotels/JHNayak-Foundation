import { Box, Typography } from '@mui/material';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useAlphaIntelligenceBreakdownStyles } from './AlphaIntelligenceBreakdown.styles';
import {
  alphaIntelligenceScore,
  alphaScoreItems,
  alphaSummary,
} from './mockData';

type AlphaIntelligenceBreakdownProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const AlphaIntelligenceBreakdown = ({
  colorMode,
}: AlphaIntelligenceBreakdownProps) => {
  const styles = useAlphaIntelligenceBreakdownStyles(colorMode);

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>
        Alpha Intelligence Score Breakdown
      </Typography>
      <Box sx={styles.card}>
        <Box sx={styles.gaugeWrapper}>
          <Box sx={styles.gauge(alphaIntelligenceScore)}>
            <Box sx={styles.gaugeContent}>
              <Typography sx={styles.gaugeScore}>
                {alphaIntelligenceScore}
              </Typography>
              <Typography sx={styles.gaugeLabel}>Alpha Score</Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={styles.scoreGrid}>
          {alphaScoreItems.map((item) => (
            <Box key={item.label} sx={styles.scoreItem}>
              <Box sx={styles.scoreHeader}>
                <Typography sx={styles.scoreLabel}>{item.label}</Typography>
                <Typography sx={styles.strength}>{item.strength}</Typography>
                <Typography sx={styles.scoreValue}>{item.score}</Typography>
              </Box>
              <Box sx={styles.track}>
                <Box sx={styles.fill(item.score, item.tone)} />
              </Box>
            </Box>
          ))}
        </Box>

        <Box sx={styles.summaryBox}>
          <Typography sx={styles.summaryTitle}>{alphaSummary.title}</Typography>
          <Typography sx={styles.summaryText}>
            {alphaSummary.description}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default AlphaIntelligenceBreakdown;
