import { Box, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalSentimentDaily } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentDaily';
import { useAiNewsSummary } from '../../../../api-hooks/technical-indicator/useAiNewsSummary';
import { useTechnicalEvents } from '../../../../api-hooks/technical-indicator/useTechnicalEvents';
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

const capitalize = (val: string | null | undefined): string => {
  if (!val) return '';
  return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
};

const formatSignedScore = (
  value: number | null | undefined,
  decimals = 2
): string => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return (0).toFixed(decimals);
  }
  const num = Number(value);
  const formatted = num.toFixed(decimals);
  if (num > 0) return `+${formatted}`;
  return formatted;
};

const toTechnicalPercent = (value: number | null | undefined): number => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 0;
  }
  return Math.round(Number(value) * 100);
};

const getSignedScoreLabel = (value: number | null | undefined): string => {
  if (value === null || value === undefined || Number.isNaN(Number(value)) || value === 0) {
    return 'Neutral';
  }
  return value > 0 ? 'Positive' : 'Negative';
};

const mapSignedScoreToGauge = (
  value: number | null | undefined,
  fallback: number
): number => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return fallback;
  }
  return Math.round((Number(value) + 1) * 50);
};

const toImportancePercent = (value: number | null | undefined): number => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 0;
  }
  return Math.min(100, Math.round(Number(value) * 100));
};

const humanizeCategory = (value: string | null | undefined): string => {
  if (!value?.trim()) return 'No data';
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => capitalize(part))
    .join(' ');
};

const EMPTY_CARD = {
  displayScore: '-',
  showSuffix: false,
  suffixText: '/100',
  gaugeScore: 0,
  gaugeLabel: 'No data',
} as const;

const IndicatorCards = ({ colorMode }: IndicatorCardsProps) => {
  const styles = useIndicatorCardsStyles(colorMode);
  const { stockId, dataTicker, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && Boolean(dataTicker) && !isStockLoading;

  const { data = [] } = useTechnicalSentimentDaily(stockId, 1, {
    enabled: canFetchStockData,
  });
  const { data: newsSummary } = useAiNewsSummary(stockId, {
    enabled: canFetchStockData,
  });
  const { data: events = [] } = useTechnicalEvents(stockId, 1, {
    enabled: canFetchStockData,
  });

  const record = data?.[0];
  const latestEvent = events?.[0];

  const hasNewsData = Boolean(
    newsSummary &&
      Number(newsSummary.stock_id) === Number(stockId) &&
      (newsSummary.news_score != null ||
        newsSummary.news_count != null ||
        newsSummary.news_tone?.trim() ||
        newsSummary.sentiment_split?.trim() ||
        newsSummary.sentiment?.trim())
  );

  const hasEventData = Boolean(
    latestEvent &&
      Number(latestEvent.stock_id) === Number(stockId) &&
      (latestEvent.importance_score != null ||
        latestEvent.headline?.trim() ||
        latestEvent.summary_short?.trim() ||
        latestEvent.published_at)
  );

  return (
    <Box sx={styles.container}>
      <Box sx={styles.cardsRow}>
        {indicatorScoreCards.map((card) => {
          const color = TONE_COLORS[card.tone];
          const isTechnical = card.title === 'Technical';
          const isSentiment = card.title === 'Sentiment';
          const isNews = card.title === 'News';
          const isEvents = card.title === 'Events';

          let displayScore = String(card.score);
          let showSuffix = true;
          let suffixText = '/100';
          let gaugeScore = card.score;
          let gaugeLabel = card.label;

          if (isTechnical && record) {
            const signalText = record.tech_signal ? capitalize(record.tech_signal) : 'Neutral';
            const scoreVal = toTechnicalPercent(record.technical_score);
            displayScore = String(scoreVal);
            showSuffix = true;
            suffixText = '/100';
            gaugeScore = scoreVal;
            gaugeLabel = signalText;
          } else if (isSentiment && record) {
            const scoreVal = formatSignedScore(record.sent_score, 2);
            const labelText = record.sent_label ? capitalize(record.sent_label) : getSignedScoreLabel(record.sent_score);
            displayScore = scoreVal;
            showSuffix = false;
            gaugeScore = mapSignedScoreToGauge(record.sent_score, card.score);
            gaugeLabel = labelText;
          } else if (isNews) {
            if (hasNewsData) {
              displayScore = formatSignedScore(newsSummary?.news_score, 3);
              showSuffix = false;
              gaugeScore = mapSignedScoreToGauge(
                newsSummary?.news_score,
                toTechnicalPercent(newsSummary?.news_score)
              );
              gaugeLabel = newsSummary?.news_tone
                ? capitalize(newsSummary.news_tone)
                : getSignedScoreLabel(newsSummary?.news_score);
            } else {
              displayScore = EMPTY_CARD.displayScore;
              showSuffix = EMPTY_CARD.showSuffix;
              gaugeScore = EMPTY_CARD.gaugeScore;
              gaugeLabel = EMPTY_CARD.gaugeLabel;
            }
          } else if (isEvents) {
            if (hasEventData) {
              const scoreVal = toImportancePercent(latestEvent?.importance_score);
              displayScore = String(scoreVal);
              showSuffix = true;
              suffixText = '/100';
              gaugeScore = scoreVal;
              gaugeLabel = humanizeCategory(latestEvent?.news_category);
            } else {
              displayScore = EMPTY_CARD.displayScore;
              showSuffix = EMPTY_CARD.showSuffix;
              gaugeScore = EMPTY_CARD.gaugeScore;
              gaugeLabel = EMPTY_CARD.gaugeLabel;
            }
          }

          return (
            <Box key={card.title} sx={styles.card}>
              <Typography sx={styles.title}>{card.title}</Typography>
              <Box sx={styles.scoreRow}>
                <Typography sx={styles.score}>
                  {displayScore}
                </Typography>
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
