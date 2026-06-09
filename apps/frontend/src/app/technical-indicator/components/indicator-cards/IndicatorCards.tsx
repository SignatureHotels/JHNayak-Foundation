import { Box, Typography } from '@mui/material';
import {
  indicatorRecommendationCard,
  indicatorScoreCards,
  IndicatorCardTone,
} from '../../mock-data';
import { themeColors } from '../../../../theme/palette';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useIndicatorCardsStyles } from './IndicatorCards.styles';

const TONE_COLORS: Record<IndicatorCardTone, string> = {
  positive: themeColors.green,
  info: '#4EA3FF',
  danger: '#FF5E66',
};

type IndicatorCardsProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const IndicatorCards = ({ colorMode }: IndicatorCardsProps) => {
  const styles = useIndicatorCardsStyles(colorMode);

  return (
    <Box sx={styles.container}>
      <Box sx={styles.cardsRow}>
        {indicatorScoreCards.map((card) => {
          const color = TONE_COLORS[card.tone];

          return (
            <Box key={card.title} sx={styles.card}>
              <Typography sx={styles.title}>{card.title}</Typography>
              <Box sx={styles.scoreRow}>
                <Typography sx={styles.score}>{card.score}</Typography>
                <Typography sx={styles.scoreSuffix}>/100</Typography>
              </Box>
              <Box sx={styles.gaugeWrapper}>
                <Box sx={styles.gauge(card.score, color)}>
                  <Typography sx={styles.gaugeText(color)}>
                    {card.label}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}

        <Box sx={styles.recommendationCard}>
          <Typography sx={styles.recommendationTitle}>
            {indicatorRecommendationCard.title}
          </Typography>
          <Box sx={styles.buyButton}>{indicatorRecommendationCard.action}</Box>
          <Box sx={styles.confidenceWrapper}>
            <Typography sx={styles.confidenceValue}>
              {indicatorRecommendationCard.confidence}%
            </Typography>
            <Typography sx={styles.confidenceLabel}>Confidence</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default IndicatorCards;
