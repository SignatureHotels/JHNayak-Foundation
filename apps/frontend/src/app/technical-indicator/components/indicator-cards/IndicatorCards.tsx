import { Box, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useAlphaScore } from '../../../../api-hooks/technical-indicator/useAlphaScore';
import { useTechnicalFundamentalGrades } from '../../../../api-hooks/technical-indicator/useTechnicalFundamentalGrades';
import { useTechnicalSentimentScore } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentScore';
import { useTechnicalIndicatorV2 } from '../../../../api-hooks/technical-indicator/useTechnicalIndicatorV2';
import { useTechnicalNewsScore } from '../../../../api-hooks/technical-indicator/useTechnicalNewsScore';
import { useTechnicalEventsScore } from '../../../../api-hooks/technical-indicator/useTechnicalEventsScore';
import {
  INDICATOR_SCORE_CARDS,
  IndicatorCardTone,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useIndicatorCardsStyles } from './IndicatorCards.styles';

const TONE_COLORS: Record<IndicatorCardTone, string> = {
  positive: themeColors.green,
  info: '#4EA3FF',
  danger: '#FF5E66',
};

const GAUGE_COLORS = {
  positive: TONE_COLORS.positive,
  neutral: TONE_COLORS.info,
  negative: TONE_COLORS.danger,
} as const;

type IndicatorCardsProps = {
  colorMode: TechnicalIndicatorColorMode;
  shouldFetchWhenInView?: boolean;
};

type CardDisplay = {
  displayScore: string;
  showSuffix: boolean;
  suffixText: string;
  gaugeScore: number;
  gaugeLabel: string;
  gaugeColor?: string;
  topRightGrade?: string | null;
};

const formatGaugeLabel = (label: string | null | undefined): string => {
  if (!label?.trim()) return '';

  return label
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const getGaugeTextStyleKey = (label: string): 'short' | 'medium' | 'long' => {
  if (label.length > 14) return 'long';
  if (label.length > 9) return 'medium';
  return 'short';
};

const toRoundedScore = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Math.round(Number(value));
};

const toIndicatorV2PercentScore = (
  value: number | null | undefined
): number | null => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }

  return toRoundedScore(Number(value) * 100);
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

const getAlphaScoreLabel = (score: number | null | undefined): string => {
  const roundedScore = toRoundedScore(score);

  if (roundedScore === null) {
    return 'No data';
  }

  if (roundedScore < 40) {
    return 'Negative';
  }

  if (roundedScore <= 60) {
    return 'Neutral';
  }

  return 'Positive';
};

const getGaugeColorFromLabel = (label: string | null | undefined): string => {
  const normalized = (label || '').toLowerCase();

  if (
    normalized.includes('bull') ||
    normalized.includes('strong') ||
    normalized.includes('positive') ||
    normalized.includes('high') ||
    normalized.includes('buy')
  ) {
    return GAUGE_COLORS.positive;
  }

  if (
    normalized.includes('bear') ||
    normalized.includes('critical') ||
    normalized.includes('negative') ||
    normalized.includes('low') ||
    normalized.includes('sell')
  ) {
    return GAUGE_COLORS.negative;
  }

  return GAUGE_COLORS.neutral;
};

const getGaugeColorFromScore = (
  score: number | null | undefined
): string | undefined => {
  const roundedScore = toRoundedScore(score);

  if (roundedScore === null) {
    return undefined;
  }

  if (roundedScore < 40) {
    return GAUGE_COLORS.negative;
  }

  if (roundedScore <= 60) {
    return GAUGE_COLORS.neutral;
  }

  return GAUGE_COLORS.positive;
};

const resolveGaugeColor = (
  score: number | null | undefined,
  label: string | null | undefined
): string => getGaugeColorFromScore(score) ?? getGaugeColorFromLabel(label);

const buildPercentCard = (
  score: number | null | undefined,
  label: string | null | undefined,
  fallbackLabel = 'No data'
): CardDisplay => {
  const roundedScore = toRoundedScore(score);
  const rawLabel =
    roundedScore === null
      ? fallbackLabel
      : label?.trim() || fallbackLabel;
  const gaugeLabel = formatGaugeLabel(rawLabel) || rawLabel;

  if (roundedScore === null) {
    return {
      displayScore: '-',
      showSuffix: false,
      suffixText: '/100',
      gaugeScore: 0,
      gaugeLabel,
      gaugeColor: getGaugeColorFromLabel(gaugeLabel),
    };
  }

  return {
    displayScore: String(roundedScore),
    showSuffix: true,
    suffixText: '/100',
    gaugeScore: roundedScore,
    gaugeLabel,
    gaugeColor: resolveGaugeColor(roundedScore, gaugeLabel),
  };
};

const EMPTY_CARD: CardDisplay = {
  displayScore: '-',
  showSuffix: false,
  suffixText: '/100',
  gaugeScore: 0,
  gaugeLabel: 'No data',
  gaugeColor: GAUGE_COLORS.neutral,
};

const IndicatorCards = ({
  colorMode,
  shouldFetchWhenInView = false,
}: IndicatorCardsProps) => {
  const styles = useIndicatorCardsStyles(colorMode);
  const { stockId, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && !isStockLoading;

  const { data: alphaScore, ref } = useAlphaScore(
    stockId,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const { data: fundamentalGrades = [] } = useTechnicalFundamentalGrades(
    stockId,
    1,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const { data: sentimentScoreData = [] } = useTechnicalSentimentScore(
    stockId,
    1,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const { data: technicalIndicatorData = [] } = useTechnicalIndicatorV2(
    stockId,
    1,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const { data: newsScoreData = [] } = useTechnicalNewsScore(
    stockId,
    1,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const { data: eventsScoreData = [] } = useTechnicalEventsScore(
    stockId,
    1,
    shouldFetchWhenInView,
    {
      enabled: canFetchStockData,
    }
  );
  const fundamentalGrade = fundamentalGrades[0];
  const sentimentScoreRecord = sentimentScoreData[0];
  const technicalIndicatorRecord = technicalIndicatorData[0];
  const newsScoreRecord = newsScoreData[0];
  const eventsScoreRecord = eventsScoreData[0];

  const getCardDisplay = (title: string): CardDisplay => {
    switch (title) {
      case 'Alpha Score':
        if (!alphaScore) return EMPTY_CARD;

        return buildPercentCard(
          alphaScore.alpha_score,
          alphaScore.recommendation?.trim() ||
            alphaScore.score_status?.trim() ||
            getAlphaScoreLabel(alphaScore.alpha_score),
          'No data'
        );
      case 'Technical': {
        if (!technicalIndicatorRecord) return EMPTY_CARD;

        const technicalScore = toIndicatorV2PercentScore(
          technicalIndicatorRecord.technical_score
        );

        return buildPercentCard(
          technicalScore,
          technicalIndicatorRecord.tech_signal || 'Neutral',
          'Neutral'
        );
      }
      case 'Sentiment': {
        if (!sentimentScoreRecord) return EMPTY_CARD;

        const score =
          sentimentScoreRecord.final_sentiment_score ??
          sentimentScoreRecord.current_sentiment_score;

        return buildPercentCard(
          score,
          sentimentScoreRecord.final_sentiment_label || undefined,
          'Neutral'
        );
      }
      case 'Fundamental': {
        const gradeLabel = fundamentalGrade?.grade?.trim() || null;
        const score = fundamentalGrade?.final_score;

        if (!fundamentalGrade || score == null) {
          return EMPTY_CARD;
        }

        const display = buildPercentCard(
          score,
          gradeLabel || getScoreStrengthLabel(score),
          'No data'
        );

        if (gradeLabel) {
          return {
            ...display,
            topRightGrade: gradeLabel,
          };
        }

        return display;
      }
      case 'News': {
        if (!newsScoreRecord) return EMPTY_CARD;

        return buildPercentCard(
          newsScoreRecord.final_news_score,
          newsScoreRecord.final_news_label,
          'No data'
        );
      }
      case 'Events': {
        if (!eventsScoreRecord) return EMPTY_CARD;

        return buildPercentCard(
          eventsScoreRecord.event_score,
          eventsScoreRecord.final_event_label,
          'No data'
        );
      }
      default:
        return EMPTY_CARD;
    }
  };

  return (
    <Box ref={ref} sx={styles.container}>
      <Box sx={styles.cardsRow}>
        {INDICATOR_SCORE_CARDS.map((card) => {
          const {
            displayScore,
            showSuffix,
            suffixText,
            gaugeScore,
            gaugeLabel,
            gaugeColor,
            topRightGrade,
          } = getCardDisplay(card.title);
          const color = gaugeColor ?? GAUGE_COLORS.neutral;
          const showFundamentalTopRight = Boolean(topRightGrade);

          return (
            <Box key={card.title} sx={styles.card}>
              <Box sx={styles.cardHeader}>
                <Typography sx={styles.title}>{card.title}</Typography>
                {showFundamentalTopRight && (
                  <Typography sx={styles.fundamentalTopRightGrade}>
                    {topRightGrade}
                  </Typography>
                )}
              </Box>
              <Box sx={styles.scoreRow}>
                <Typography sx={styles.score}>{displayScore}</Typography>
                {showSuffix && (
                  <Typography sx={styles.scoreSuffix}>{suffixText}</Typography>
                )}
              </Box>
              <Box sx={styles.gaugeWrapper}>
                <Box sx={styles.gauge(gaugeScore, color)}>
                  <Typography
                    sx={styles.gaugeText(
                      color,
                      getGaugeTextStyleKey(gaugeLabel)
                    )}
                  >
                    {gaugeLabel}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default IndicatorCards;
