import { Box, CircularProgress, Typography } from '@mui/material';
import { TechnicalAlphaScore } from '@ef-workspace/shared-utility';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useAlphaScore } from '../../../../api-hooks/technical-indicator/useAlphaScore';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useAlphaIntelligenceBreakdownStyles } from './AlphaIntelligenceBreakdown.styles';

type AlphaIntelligenceBreakdownProps = {
  colorMode: TechnicalIndicatorColorMode;
};

type ScoreTone = 'green' | 'blue' | 'red';

type BreakdownItem = {
  label: string;
  strength: string;
  score: number;
  tone: ScoreTone;
};

const toRoundedScore = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Math.round(Number(value));
};

const formatStrength = (value: string | null | undefined): string =>
  value?.trim().toUpperCase() || '-';

const getScoreStrengthLabel = (score: number | null | undefined): string => {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return '-';
  }

  const normalized = Number(score);
  if (normalized >= 80) return 'VERY HIGH';
  if (normalized >= 60) return 'HIGH';
  if (normalized >= 40) return 'MODERATE';
  if (normalized >= 20) return 'LOW';
  return 'VERY LOW';
};

const getToneFromLabel = (label: string | null | undefined): ScoreTone => {
  const normalized = (label || '').toLowerCase();

  if (
    normalized.includes('bull') ||
    normalized.includes('strong') ||
    normalized.includes('positive') ||
    normalized.includes('high') ||
    normalized.includes('buy')
  ) {
    return 'green';
  }

  if (
    normalized.includes('bear') ||
    normalized.includes('critical') ||
    normalized.includes('negative') ||
    normalized.includes('low') ||
    normalized.includes('sell')
  ) {
    return 'red';
  }

  return 'blue';
};

const buildBreakdownItems = (
  alphaScore: TechnicalAlphaScore | null | undefined
): BreakdownItem[] => {
  if (!alphaScore) return [];

  const items: Array<BreakdownItem | null> = [
    (() => {
      const score = toRoundedScore(alphaScore.technical_score);
      const strength = formatStrength(alphaScore.technical_direction);
      if (score === null) return null;
      return {
        label: 'Technical Score',
        strength,
        score,
        tone: getToneFromLabel(alphaScore.technical_direction),
      };
    })(),
    (() => {
      const score = toRoundedScore(alphaScore.sentiment_score);
      const strength = formatStrength(alphaScore.final_sentiment_label);
      if (score === null) return null;
      return {
        label: 'Sentiment Score',
        strength,
        score,
        tone: getToneFromLabel(alphaScore.final_sentiment_label),
      };
    })(),
    (() => {
      const score = toRoundedScore(alphaScore.fundamental_score);
      const strengthLabel = getScoreStrengthLabel(alphaScore.fundamental_score);
      if (score === null) return null;
      return {
        label: 'Fundamental Score',
        strength: strengthLabel,
        score,
        tone: getToneFromLabel(strengthLabel),
      };
    })(),
    (() => {
      const score = toRoundedScore(alphaScore.news_score);
      const strength = formatStrength(alphaScore.final_news_label);
      if (score === null) return null;
      return {
        label: 'News Score',
        strength,
        score,
        tone: getToneFromLabel(alphaScore.final_news_label),
      };
    })(),
    (() => {
      const score = toRoundedScore(alphaScore.event_score);
      const strength = formatStrength(alphaScore.final_event_label);
      if (score === null) return null;
      return {
        label: 'Event Score',
        strength,
        score,
        tone: getToneFromLabel(alphaScore.final_event_label),
      };
    })(),
  ];

  return items.filter((item): item is BreakdownItem => item !== null);
};

const AlphaIntelligenceBreakdown = ({
  colorMode,
}: AlphaIntelligenceBreakdownProps) => {
  const styles = useAlphaIntelligenceBreakdownStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId, dataTicker, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && Boolean(dataTicker) && !isStockLoading;

  const { data: alphaScore, isLoading, error } = useAlphaScore(stockId, {
    enabled: canFetchStockData,
  });

  const alphaScoreValue = toRoundedScore(alphaScore?.alpha_score) ?? 0;
  const breakdownItems = buildBreakdownItems(alphaScore);
  const summaryTitle = alphaScore?.recommendation?.trim().toUpperCase();
  const summaryText = [alphaScore?.confidence_level, alphaScore?.score_status]
    .filter((value) => Boolean(value?.trim()))
    .map((value) => value?.trim().toUpperCase())
    .join(' · ');
  const showSummary = Boolean(summaryTitle || summaryText);

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>
        Alpha Intelligence Score Breakdown
      </Typography>
      <Box sx={styles.card}>
        {isLoading ? (
          <Box sx={styles.stateContent}>
            <CircularProgress size={32} sx={{ color: colors.accent }} />
          </Box>
        ) : error ? (
          <Box sx={styles.stateContent}>
            <Typography sx={styles.stateText}>
              Failed to load alpha score breakdown
            </Typography>
          </Box>
        ) : !alphaScore ? (
          <Box sx={styles.stateContent}>
            <Typography sx={styles.stateText}>
              No alpha score breakdown available
            </Typography>
          </Box>
        ) : (
          <>
            <Box sx={styles.gaugeWrapper}>
              <Box sx={styles.gauge(alphaScoreValue)}>
                <Box sx={styles.gaugeContent}>
                  <Typography sx={styles.gaugeScore}>
                    {alphaScoreValue}
                  </Typography>
                  <Typography sx={styles.gaugeLabel}>Alpha Score</Typography>
                </Box>
              </Box>
            </Box>

            {breakdownItems.length > 0 ? (
              <Box sx={styles.scoreGrid}>
                {breakdownItems.map((item) => (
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
            ) : (
              <Box sx={styles.stateContent}>
                <Typography sx={styles.stateText}>
                  No score breakdown metrics available
                </Typography>
              </Box>
            )}

            {showSummary && (
              <Box sx={styles.summaryBox}>
                {summaryTitle && (
                  <Typography sx={styles.summaryTitle}>{summaryTitle}</Typography>
                )}
                {summaryText && (
                  <Typography sx={styles.summaryText}>{summaryText}</Typography>
                )}
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default AlphaIntelligenceBreakdown;
