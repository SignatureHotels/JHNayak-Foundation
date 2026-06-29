import { Box, CircularProgress, Fade, Tooltip, Typography } from '@mui/material';
import { EnhancedCompositeSignal } from '@ef-workspace/shared-utility';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useEnhancedCompositeSignals } from '../../../../api-hooks/technical-indicator/useEnhancedCompositeSignals';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useCompositeSignalIntelligenceStyles } from './CompositeSignalIntelligence.styles';

type CompositeSignalIntelligenceProps = {
  colorMode: TechnicalIndicatorColorMode;
  shouldFetchWhenInView?: boolean;
};

const capitalize = (value: string | null | undefined): string => {
  if (!value) return 'Neutral';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

const formatScore = (value: number | null | undefined): string => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '-';
  }
  return Number(value).toFixed(2);
};

const formatConfidence = (value: number | null | undefined): number => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 0;
  }
  const num = Number(value);
  return num <= 1 ? Math.round(num * 100) : Math.round(num);
};

const formatConfirmation = (value: boolean | null | undefined): string =>
  value ? '✓' : '✗';

const formatConditionKey = (key: string): string =>
  key
    .replace(/_condition$/i, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatConditionValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.map((item) => formatConditionValue(item)).filter(Boolean).join(', ');
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([nestedKey, nestedValue]) => {
        const nestedText = formatConditionValue(nestedValue);
        return nestedText ? `${formatConditionKey(nestedKey)}: ${nestedText}` : '';
      })
      .filter(Boolean)
      .join('; ');
  }
  return String(value);
};

const parseConditions = (conditions: unknown): string[] => {
  if (!conditions) return [];

  let parsed: unknown = conditions;
  if (typeof conditions === 'string') {
    try {
      parsed = JSON.parse(conditions);
    } catch {
      return [conditions];
    }
  }

  if (Array.isArray(parsed)) {
    return parsed
      .map((item) => formatConditionValue(item))
      .filter(Boolean);
  }

  if (typeof parsed === 'object' && parsed !== null) {
    return Object.entries(parsed as Record<string, unknown>)
      .map(([key, value]) => {
        const valueText = formatConditionValue(value);
        if (!valueText) return null;
        return `${formatConditionKey(key)}: ${valueText}`;
      })
      .filter((item): item is string => Boolean(item));
  }

  return [];
};

const formatSentiment = (
  score: number | null | undefined,
  label: string | null | undefined
): string => {
  const scoreText = formatScore(score);
  if (!label) return scoreText;
  return `${scoreText} (${capitalize(label)})`;
};

const mapSignalToCard = (signal: EnhancedCompositeSignal) => ({
  title: signal.composite_name || signal.composite_code || 'Composite Signal',
  status: capitalize(signal.direction),
  confidence: formatConfidence(signal.confidence_score),
  rows: [
    {
      label: 'Sentiment',
      value: formatSentiment(signal.sentiment_score, signal.sentiment_label),
    },
    { label: 'News', value: formatConfirmation(signal.news_confirmation) },
  ],
  conditions: parseConditions(signal.conditions),
  interpretation: signal.interpretation || '-',
  triggerReason: signal.trigger_reason?.trim() || '',
});

const CompositeSignalIntelligence = ({
  colorMode,
  shouldFetchWhenInView = false,
}: CompositeSignalIntelligenceProps) => {
  const styles = useCompositeSignalIntelligenceStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId } = useStockFromTicker();
  const { data = [], isLoading, error, ref } = useEnhancedCompositeSignals(
    stockId,
    '1D',
    10,
    shouldFetchWhenInView,
    {
      enabled: !!stockId,
    }
  );

  const cards = data.map(mapSignalToCard);

  if (isLoading) {
    return (
      <Box ref={ref} sx={styles.container}>
        <Typography sx={styles.title}>Composite Signal Intelligence</Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 1,
          }}
        >
          <CircularProgress size={32} sx={{ color: colors.accent }} />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box ref={ref} sx={styles.container}>
        <Typography sx={styles.title}>Composite Signal Intelligence</Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 1,
          }}
        >
          <Typography sx={{ color: colors.bearish, fontSize: '0.88rem' }}>
            Failed to load composite signals
          </Typography>
        </Box>
      </Box>
    );
  }

  if (cards.length === 0) {
    return (
      <Box ref={ref} sx={styles.container}>
        <Typography sx={styles.title}>Composite Signal Intelligence</Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 1,
          }}
        >
          <Typography sx={{ color: colors.textMuted, fontSize: '0.88rem' }}>
            No composite signals available
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box ref={ref} sx={styles.container}>
      <Typography sx={styles.title}>Composite Signal Intelligence</Typography>
      <Box sx={styles.cardsRow}>
        {cards.map((card, index) => (
          <Box key={`${card.title}-${index}`} sx={styles.card}>
            <Box sx={styles.cardTop}>
              <Box sx={styles.signalGroup}>
                <Typography sx={styles.cardTitle}>{card.title}</Typography>
              </Box>
              <Box sx={styles.confidenceGroup}>
                <Typography sx={styles.confidenceLabel}>Confidence</Typography>
                <Typography sx={styles.confidenceValue}>
                  {card.confidence}%
                </Typography>
              </Box>
            </Box>

            <Box sx={styles.rows}>
              <Box sx={styles.row}>
                <Typography sx={styles.rowLabel}>Technical</Typography>
                <Box sx={styles.rowStatusPill(card.status)}>{card.status}</Box>
              </Box>
              {card.rows.map((row) => (
                <Box key={`${card.title}-${index}-${row.label}`} sx={styles.row}>
                  <Typography sx={styles.rowLabel}>{row.label}</Typography>
                  <Typography sx={styles.rowValue}>{row.value}</Typography>
                </Box>
              ))}
            </Box>

            <Box sx={styles.evidenceBlock}>
              <Typography sx={styles.evidenceLabel}>Conditions</Typography>
              <Box component="ul" sx={styles.evidenceList}>
                {card.conditions.length > 0 ? (
                  card.conditions.map((item) => (
                    <Box
                      key={`${card.title}-${index}-${item}`}
                      component="li"
                      sx={styles.evidenceItem}
                    >
                      <Box sx={styles.checkIcon}>✓</Box>
                      <span>{item}</span>
                    </Box>
                  ))
                ) : (
                  <Typography sx={styles.interpretationText}>-</Typography>
                )}
              </Box>
            </Box>

            <Tooltip
              title={card.triggerReason}
              arrow
              placement="top"
              enterDelay={250}
              leaveDelay={120}
              enterNextDelay={120}
              TransitionComponent={Fade}
              TransitionProps={{ timeout: { enter: 220, exit: 180 } }}
              disableHoverListener={!card.triggerReason}
              disableFocusListener={!card.triggerReason}
              disableTouchListener={!card.triggerReason}
              slotProps={{
                tooltip: {
                  sx: styles.interpretationTooltip,
                },
                arrow: {
                  sx: styles.interpretationTooltipArrow,
                },
                popper: {
                  modifiers: [
                    {
                      name: 'offset',
                      options: { offset: [0, -6] },
                    },
                  ],
                },
              }}
            >
              <Box
                sx={[
                  styles.interpretationBox,
                  card.triggerReason ? styles.interpretationBoxInteractive : false,
                ]}
              >
                <Typography sx={styles.interpretationLabel}>
                  Interpretation
                </Typography>
                <Typography sx={styles.interpretationText}>
                  {card.interpretation}
                </Typography>
              </Box>
            </Tooltip>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default CompositeSignalIntelligence;
