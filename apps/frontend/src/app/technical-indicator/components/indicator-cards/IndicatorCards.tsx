import { Box, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalSentimentDaily } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentDaily';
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

const getSignalPrefix = (signal: string | null | undefined): string => {
  const s = (signal || '').toLowerCase();
  if (s.includes('bull')) return '▲ ';
  if (s.includes('bear')) return '▼ ';
  return '';
};

const capitalize = (val: string | null | undefined): string => {
  if (!val) return '';
  return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
};

const IndicatorCards = ({ colorMode }: IndicatorCardsProps) => {
  const styles = useIndicatorCardsStyles(colorMode);
  const { stockId } = useStockFromTicker();
  const { data = [] } = useTechnicalSentimentDaily(stockId, 1);
  const record = data?.[0];

  return (
    <Box sx={styles.container}>
      <Box sx={styles.cardsRow}>
        {indicatorScoreCards.map((card) => {
          const color = TONE_COLORS[card.tone];
          const isTechnical = card.title === 'Technical';
          const isSentiment = card.title === 'Sentiment';

          let displayScore = String(card.score);
          let showSuffix = true;
          let suffixText = '/100';
          let gaugeScore = card.score;
          let gaugeLabel = card.label;

          if (isTechnical && record) {
            const signalText = record.tech_signal ? capitalize(record.tech_signal) : 'Neutral';
            const scoreVal = record.tech_score ?? 0;
            displayScore = `${getSignalPrefix(record.tech_signal)}${scoreVal}`;
            showSuffix = true;
            suffixText = '/100';
            gaugeScore = scoreVal;
            gaugeLabel = signalText;
          } else if (isSentiment && record) {
            const scoreVal = record.sent_score != null ? Number(record.sent_score).toFixed(2) : '0.00';
            const labelText = record.sent_label ? capitalize(record.sent_label) : 'Neutral';
            displayScore = scoreVal;
            showSuffix = false;
            gaugeScore = record.sent_score != null ? Math.round((Number(record.sent_score) + 1) * 50) : card.score;
            gaugeLabel = labelText;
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
