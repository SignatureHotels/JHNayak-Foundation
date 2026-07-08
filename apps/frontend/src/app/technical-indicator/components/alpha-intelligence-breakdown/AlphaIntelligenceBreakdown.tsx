import { Box, CircularProgress, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useAlphaScore } from '../../../../api-hooks/technical-indicator/useAlphaScore';
import { useTechnicalIndicatorV2 } from '../../../../api-hooks/technical-indicator/useTechnicalIndicatorV2';
import { useTechnicalSentimentScore } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentScore';
import { useTechnicalFundamentalGrades } from '../../../../api-hooks/technical-indicator/useTechnicalFundamentalGrades';
import { useTechnicalNewsScore } from '../../../../api-hooks/technical-indicator/useTechnicalNewsScore';
import { useTechnicalEventsScore } from '../../../../api-hooks/technical-indicator/useTechnicalEventsScore';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useAlphaIntelligenceBreakdownStyles } from './AlphaIntelligenceBreakdown.styles';

type AlphaIntelligenceBreakdownProps = {
  colorMode: TechnicalIndicatorColorMode;
  shouldFetchWhenInView?: boolean;
};

type ScoreTone = 'green' | 'blue' | 'red';

type BreakdownItem = {
  label: string;
  strength: string;
  score: number;
  tone: ScoreTone;
};

type BreakdownSources = {
  technicalScore: number | null;
  technicalLabel: string | null;
  sentimentScore: number | null;
  sentimentLabel: string | null;
  fundamentalScore: number | null;
  fundamentalLabel: string | null;
  newsScore: number | null;
  newsLabel: string | null;
  eventScore: number | null;
  eventLabel: string | null;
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

const getToneFromScore = (score: number | null | undefined): ScoreTone => {
  const roundedScore = toRoundedScore(score);

  if (roundedScore === null) {
    return 'blue';
  }

  if (roundedScore < 40) {
    return 'red';
  }

  if (roundedScore <= 60) {
    return 'blue';
  }

  return 'green';
};

const resolveTone = (
  score: number | null | undefined,
  label: string | null | undefined
): ScoreTone => {
  if (label?.trim()) {
    return getToneFromLabel(label);
  }

  return getToneFromScore(score);
};

const buildBreakdownItem = (
  label: string,
  score: number | null,
  strengthLabel: string | null
): BreakdownItem | null => {
  const roundedScore = toRoundedScore(score);
  if (roundedScore === null) return null;

  const strength = formatStrength(strengthLabel);

  return {
    label,
    strength,
    score: roundedScore,
    tone: resolveTone(roundedScore, strengthLabel),
  };
};

const buildBreakdownItems = (sources: BreakdownSources): BreakdownItem[] => {
  const items: Array<BreakdownItem | null> = [
    buildBreakdownItem(
      'Technical Score',
      sources.technicalScore,
      sources.technicalLabel
    ),
    buildBreakdownItem(
      'Sentiment Score',
      sources.sentimentScore,
      sources.sentimentLabel
    ),
    buildBreakdownItem(
      'Fundamental Score',
      sources.fundamentalScore,
      sources.fundamentalLabel ||
        getScoreStrengthLabel(sources.fundamentalScore)
    ),
    buildBreakdownItem('News Score', sources.newsScore, sources.newsLabel),
    buildBreakdownItem('Event Score', sources.eventScore, sources.eventLabel),
  ];

  return items.filter((item): item is BreakdownItem => item !== null);
};

const AlphaIntelligenceBreakdown = ({
  colorMode,
  shouldFetchWhenInView = false,
}: AlphaIntelligenceBreakdownProps) => {
  const styles = useAlphaIntelligenceBreakdownStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && !isStockLoading;

  const { data: alphaScore, isLoading: isAlphaLoading, error, ref } =
    useAlphaScore(stockId, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });
  const { data: technicalIndicatorData = [], isLoading: isTechnicalLoading } =
    useTechnicalIndicatorV2(stockId, 1, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });
  const { data: sentimentScoreData = [], isLoading: isSentimentLoading } =
    useTechnicalSentimentScore(stockId, 1, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });
  const { data: fundamentalGrades = [], isLoading: isFundamentalLoading } =
    useTechnicalFundamentalGrades(stockId, 1, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });
  const { data: newsScoreData = [], isLoading: isNewsLoading } =
    useTechnicalNewsScore(stockId, 1, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });
  const { data: eventsScoreData = [], isLoading: isEventsLoading } =
    useTechnicalEventsScore(stockId, 1, shouldFetchWhenInView, {
      enabled: canFetchStockData,
    });

  const technicalIndicatorRecord = technicalIndicatorData[0];
  const sentimentScoreRecord = sentimentScoreData[0];
  const fundamentalGradeRecord = fundamentalGrades[0];
  const newsScoreRecord = newsScoreData[0];
  const eventsScoreRecord = eventsScoreData[0];

  const breakdownItems = buildBreakdownItems({
    technicalScore: toIndicatorV2PercentScore(
      technicalIndicatorRecord?.technical_score
    ),
    technicalLabel: technicalIndicatorRecord?.tech_signal ?? null,
    sentimentScore:
      sentimentScoreRecord?.final_sentiment_score ??
      sentimentScoreRecord?.current_sentiment_score ??
      null,
    sentimentLabel: sentimentScoreRecord?.final_sentiment_label ?? null,
    fundamentalScore: fundamentalGradeRecord?.final_score ?? null,
    fundamentalLabel: fundamentalGradeRecord?.grade ?? null,
    newsScore: newsScoreRecord?.final_news_score ?? null,
    newsLabel: newsScoreRecord?.final_news_label ?? null,
    eventScore: eventsScoreRecord?.event_score ?? null,
    eventLabel: eventsScoreRecord?.final_event_label ?? null,
  });

  const alphaScoreValue = toRoundedScore(alphaScore?.alpha_score) ?? 0;
  const isLoading =
    isStockLoading ||
    (canFetchStockData &&
      (isAlphaLoading ||
        isTechnicalLoading ||
        isSentimentLoading ||
        isFundamentalLoading ||
        isNewsLoading ||
        isEventsLoading));
  const hasContent = Boolean(alphaScore) || breakdownItems.length > 0;

  return (
    <Box ref={ref} sx={styles.container}>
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
        ) : !hasContent ? (
          <Box sx={styles.stateContent}>
            <Typography sx={styles.stateText}>
              No alpha score breakdown available
            </Typography>
          </Box>
        ) : (
          <>
            {alphaScore ? (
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
            ) : null}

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
          </>
        )}
      </Box>
    </Box>
  );
};

export default AlphaIntelligenceBreakdown;
