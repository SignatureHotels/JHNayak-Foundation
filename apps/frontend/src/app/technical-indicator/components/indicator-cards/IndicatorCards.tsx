import { Box, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useAlphaScore } from '../../../../api-hooks/technical-indicator/useAlphaScore';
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

type CardDisplay = {
  displayScore: string;
  showSuffix: boolean;
  suffixText: string;
  gaugeScore: number;
  gaugeLabel: string;
};

const capitalize = (val: string | null | undefined): string => {
  if (!val?.trim()) return '';
  return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
};

const toRoundedScore = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Math.round(Number(value));
};

const getScoreStrengthLabel = (score: number | null | undefined): string => {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return 'No data';
  }

  const normalized = Number(score);
  if (normalized >= 80) return 'Very High';
  if (normalized >= 60) return 'High';
  if (normalized >= 40) return 'Moderate';
  if (normalized >= 20) return 'Low';
  return 'Very Low';
};

const buildPercentCard = (
  score: number | null | undefined,
  label: string | null | undefined,
  fallbackLabel = 'No data'
): CardDisplay => {
  const roundedScore = toRoundedScore(score);

  if (roundedScore === null) {
    return {
      displayScore: '-',
      showSuffix: false,
      suffixText: '/100',
      gaugeScore: 0,
      gaugeLabel: fallbackLabel,
    };
  }

  return {
    displayScore: String(roundedScore),
    showSuffix: true,
    suffixText: '/100',
    gaugeScore: roundedScore,
    gaugeLabel: label?.trim() || fallbackLabel,
  };
};

const EMPTY_CARD: CardDisplay = {
  displayScore: '-',
  showSuffix: false,
  suffixText: '/100',
  gaugeScore: 0,
  gaugeLabel: 'No data',
};

const IndicatorCards = ({ colorMode }: IndicatorCardsProps) => {
  const styles = useIndicatorCardsStyles(colorMode);
  const { stockId, dataTicker, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && Boolean(dataTicker) && !isStockLoading;

  const { data: alphaScore } = useAlphaScore(stockId, {
    enabled: canFetchStockData,
  });

  const recommendationAction =
    alphaScore?.recommendation?.trim().toUpperCase() || '-';
  const recommendationConfidence = toRoundedScore(alphaScore?.confidence_score);

  const getCardDisplay = (title: string): CardDisplay => {
    if (!alphaScore) return EMPTY_CARD;

    switch (title) {
      case 'Alpha Score':
        return buildPercentCard(
          alphaScore.alpha_score,
          alphaScore.recommendation,
          'No data'
        );
      case 'Technical':
        return buildPercentCard(
          alphaScore.technical_score,
          alphaScore.technical_direction
            ? capitalize(alphaScore.technical_direction)
            : 'Neutral',
          'Neutral'
        );
      case 'Sentiment':
        return buildPercentCard(
          alphaScore.sentiment_score,
          alphaScore.final_sentiment_label,
          'Neutral'
        );
      case 'Fundamental':
        return buildPercentCard(
          alphaScore.fundamental_score,
          getScoreStrengthLabel(alphaScore.fundamental_score),
          'No data'
        );
      case 'News':
        return buildPercentCard(
          alphaScore.news_score,
          alphaScore.final_news_label,
          'No data'
        );
      case 'Events':
        return buildPercentCard(
          alphaScore.event_score,
          alphaScore.final_event_label,
          'No data'
        );
      default:
        return EMPTY_CARD;
    }
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.cardsRow}>
        {indicatorScoreCards.map((card) => {
          const color = TONE_COLORS[card.tone];
          const { displayScore, showSuffix, suffixText, gaugeScore, gaugeLabel } =
            getCardDisplay(card.title);

          return (
            <Box key={card.title} sx={styles.card}>
              <Typography sx={styles.title}>{card.title}</Typography>
              <Box sx={styles.scoreRow}>
                <Typography sx={styles.score}>{displayScore}</Typography>
                {showSuffix && (
                  <Typography sx={styles.scoreSuffix}>{suffixText}</Typography>
                )}
              </Box>
              <Box sx={styles.gaugeWrapper}>
                <Box sx={styles.gauge(gaugeScore, color)}>
                  <Typography sx={styles.gaugeText(color)}>
                    {gaugeLabel}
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
          <Box sx={styles.buyButton}>{recommendationAction}</Box>
          <Box sx={styles.confidenceWrapper}>
            <Typography sx={styles.confidenceValue}>
              {recommendationConfidence !== null
                ? `${recommendationConfidence}%`
                : '-'}
            </Typography>
            <Typography sx={styles.confidenceLabel}>Confidence</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default IndicatorCards;
