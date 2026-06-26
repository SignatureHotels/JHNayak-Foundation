import Icon from '@mdi/react';
import { Box, CircularProgress, Fade, Tooltip, Typography } from '@mui/material';
import {
  mdiChartLineVariant,
  mdiEyeOutline,
  mdiMessageOutline,
  mdiNewspaperVariantMultipleOutline,
  mdiNewspaperVariantOutline,
} from '@mdi/js';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalSentimentDaily } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentDaily';
import { useAiNewsSummary } from '../../../../api-hooks/technical-indicator/useAiNewsSummary';
import { useTechnicalEvents } from '../../../../api-hooks/technical-indicator/useTechnicalEvents';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useEvidenceStyles } from './Evidence.styles';

type EvidenceCardData = {
  title: string;
  icon: string;
  rows?: { label: string; value: string }[];
  isEmpty?: boolean;
};

const EMPTY_PLACEHOLDER = '-';

type EvidenceProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const MAX_LABEL_WORDS = 2;

const formatSignedScore = (
  value: number | null | undefined,
  decimals = 2
): string => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '-';
  }
  const num = Number(value);
  const formatted = num.toFixed(decimals);
  if (num > 0) return `+${formatted}`;
  return formatted;
};

const formatImportanceScore = (value: number | null | undefined): string => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return EMPTY_PLACEHOLDER;
  }
  return Number(value).toFixed(2);
};

const formatAiEventHeadline = (
  headline: string | null | undefined,
  summaryShort: string | null | undefined
): string => {
  const text = headline?.trim() || summaryShort?.trim();
  return text || EMPTY_PLACEHOLDER;
};

const formatEventDate = (value: string | null | undefined): string => {
  if (!value) return EMPTY_PLACEHOLDER;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  });
};

const formatCategoryLabel = (value: string | null | undefined): string => {
  if (!value?.trim()) return EMPTY_PLACEHOLDER;
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
};

const formatBullishTone = (sentimentSplit: string | null | undefined): string => {
  if (!sentimentSplit) return '-';

  const trimmed = sentimentSplit.trim();
  if (!trimmed) return '-';

  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const bullish =
      parsed.bullish ??
      parsed.Bullish ??
      parsed.positive ??
      parsed.Positive;

    if (bullish != null && !Number.isNaN(Number(bullish))) {
      return `${Number(bullish).toFixed(0)}%`;
    }
  } catch {
    // fall through
  }

  const positiveMatch = trimmed.match(
    /(\d+(?:\.\d+)?)\s*(?:positive|pos|bullish|bull)/i
  );
  const negativeMatch = trimmed.match(
    /(\d+(?:\.\d+)?)\s*(?:negative|neg|bearish|bear)/i
  );

  if (positiveMatch || negativeMatch) {
    const positive = Number(positiveMatch?.[1] ?? 0);
    const negative = Number(negativeMatch?.[1] ?? 0);
    const total = positive + negative;

    if (total > 0) {
      return `${Math.round((positive / total) * 100)}%`;
    }

    return `${positive.toFixed(0)}%`;
  }

  const percentMatch = trimmed.match(/(\d+(?:\.\d+)?)\s*%/);
  if (percentMatch) {
    return `${Number(percentMatch[1]).toFixed(0)}%`;
  }

  return trimmed;
};

const truncateToWords = (
  text: string,
  maxWords = MAX_LABEL_WORDS
): { display: string; isTruncated: boolean } => {
  const trimmed = text.trim();
  if (!trimmed) return { display: text, isTruncated: false };

  const words = trimmed.split(/\s+/);
  if (words.length <= maxWords) {
    return { display: trimmed, isTruncated: false };
  }

  return {
    display: `${words.slice(0, maxWords).join(' ')}...`,
    isTruncated: true,
  };
};

type RowTextProps = {
  text: string;
  sx: object;
  tooltipSx: object;
  tooltipArrowSx: object;
  truncateWords?: boolean;
};

const RowText = ({
  text,
  sx,
  tooltipSx,
  tooltipArrowSx,
  truncateWords = false,
}: RowTextProps) => {
  const normalizedText = String(text);
  const { display, isTruncated } = truncateWords
    ? truncateToWords(normalizedText)
    : { display: normalizedText, isTruncated: false };

  const content = (
    <Typography
      noWrap
      sx={[sx, isTruncated ? { cursor: 'help' } : false]}
    >
      {display}
    </Typography>
  );

  if (!isTruncated && !truncateWords) {
    return (
      <Tooltip
        title={normalizedText}
        arrow
        placement="top"
        enterDelay={400}
        leaveDelay={120}
        disableHoverListener={normalizedText === EMPTY_PLACEHOLDER}
        TransitionComponent={Fade}
        TransitionProps={{ timeout: { enter: 220, exit: 180 } }}
        slotProps={{
          tooltip: { sx: tooltipSx },
          arrow: { sx: tooltipArrowSx },
        }}
      >
        {content}
      </Tooltip>
    );
  }

  if (!isTruncated) return content;

  return (
    <Tooltip
      title={normalizedText}
      arrow
      placement="top"
      enterDelay={250}
      leaveDelay={120}
      TransitionComponent={Fade}
      TransitionProps={{ timeout: { enter: 220, exit: 180 } }}
      slotProps={{
        tooltip: { sx: tooltipSx },
        arrow: { sx: tooltipArrowSx },
      }}
    >
      {content}
    </Tooltip>
  );
};

const Evidence = ({ colorMode }: EvidenceProps) => {
  const styles = useEvidenceStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId, ticker, dataTicker, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && Boolean(dataTicker) && !isStockLoading;

  const { data = [], isLoading: isSentimentLoading } = useTechnicalSentimentDaily(stockId, 1, {
    enabled: canFetchStockData,
  });
  const { data: newsSummary, isLoading: isNewsLoading } = useAiNewsSummary(stockId, {
    enabled: canFetchStockData,
  });
  const { data: events = [], isLoading: isEventsLoading } = useTechnicalEvents(stockId, 1, {
    enabled: canFetchStockData,
  });

  const record = data?.[0];
  const latestEvent = events?.[0];
  const isLoading =
    isStockLoading ||
    (canFetchStockData && (isSentimentLoading || isNewsLoading || isEventsLoading));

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

  // Helper to format themes safely
  const formatThemesValue = (themesField: unknown): string => {
    if (!themesField) return '0';
    let themes: string[] = [];
    if (Array.isArray(themesField)) {
      themes = themesField;
    } else if (typeof themesField === 'string') {
      try {
        themes = JSON.parse(themesField) as string[];
      } catch {
        return '0';
      }
    }
    if (!Array.isArray(themes) || themes.length === 0) return '0';

    return `${themes.length} (${themes.join(', ')})`;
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

  if (isLoading) {
    return (
      <Box sx={styles.container}>
        <Typography sx={styles.title}>Evidence At A Glance</Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 180,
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

  const technicalRows = [
    {
      label: 'Signal',
      value: record ? `${getSignalPrefix(record.tech_signal)}${capitalize(record.tech_signal)} (${Math.round(Number(record.technical_score ?? 0) * 100)}/100)` : '-',
    },
    {
      label: 'Trend',
      value: record ? capitalize(record.tech_trend) : '-',
    },
    {
      label: 'MACD',
      value: record ? capitalize(record.tech_macd) : '-',
    },
    {
      label: 'RSI',
      value: record?.tech_rsi != null ? Number(record.tech_rsi).toFixed(1) : '-',
    },
    {
      label: 'Volume',
      value: record?.tech_volume != null ? `${Number(record.tech_volume).toFixed(2)}x avg` : '-',
    },
  ];

  const sentimentRows = [
    {
      label: 'Score',
      value: record?.sent_score != null ? `${Number(record.sent_score).toFixed(2)} (${capitalize(record.sent_label) || 'Neutral'})` : '- (Neutral)',
    },
    {
      label: 'Mentions',
      value: record?.sent_mentions != null ? String(record.sent_mentions) : '0',
    },
    {
      label: 'Trending',
      value: record?.sent_trending != null ? `${Number(record.sent_trending).toFixed(1)}x` : '0.0x',
    },
    {
      label: 'Themes',
      value: record ? formatThemesValue(record.sent_themes) : '0',
    },
  ];

  const newsRows = hasNewsData
    ? [
      {
        label: 'Score',
        value:
          newsSummary?.news_score != null
            ? formatSignedScore(newsSummary.news_score, 2)
            : EMPTY_PLACEHOLDER,
      },
      {
        label: 'Article',
        value:
          newsSummary?.news_count != null
            ? String(newsSummary.news_count)
            : EMPTY_PLACEHOLDER,
      },
      {
        label: 'News',
        value: newsSummary?.news_tone
          ? capitalize(newsSummary.news_tone)
          : EMPTY_PLACEHOLDER,
      },
      {
        label: 'Bullish Tone',
        value:
          newsSummary?.sentiment_split || newsSummary?.sentiment
            ? formatBullishTone(newsSummary.sentiment_split || newsSummary.sentiment)
            : EMPTY_PLACEHOLDER,
      },
    ]
    : [];

  const eventRows = hasEventData
    ? [
      {
        label: 'Score',
        value: formatImportanceScore(latestEvent?.importance_score),
      },
      {
        label: 'Event',
        value: formatAiEventHeadline(
          latestEvent?.headline,
          latestEvent?.summary_short
        ),
      },
      {
        label: 'Date',
        value: formatEventDate(latestEvent?.published_at),
      },
      {
        label: 'Category',
        value: formatCategoryLabel(latestEvent?.news_category),
      },
    ]
    : [];

  const cards: EvidenceCardData[] = [
    {
      title: 'TECHNICAL EVIDENCE',
      icon: mdiChartLineVariant,
      rows: technicalRows,
    },
    {
      title: 'SENTIMENT EVIDENCE',
      icon: mdiMessageOutline,
      rows: sentimentRows,
    },
    {
      title: 'FUNDAMENTAL EVIDENCE',
      icon: mdiEyeOutline,
      rows: [
        { label: 'Similar Event', value: 'High' },
        { label: 'Success Rate', value: '67%' },
        { label: 'Avg. Return', value: '13.4%' },
        { label: 'Daily Avg: 25 7x Top', value: '14 Days' },
      ],
    },
    {
      title: 'NEWS EVIDENCE',
      icon: mdiNewspaperVariantOutline,
      rows: newsRows,
      isEmpty: !hasNewsData,
    },
    {
      title: 'EVENT EVIDENCE',
      icon: mdiNewspaperVariantMultipleOutline,
      rows: eventRows,
      isEmpty: !hasEventData,
    },
  ];

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>Evidence At A Glance</Typography>
      <Box sx={styles.cardsGrid}>
        {cards.map((card, cardIdx) => (
          <Box key={`${card.title}-${cardIdx}`} sx={styles.card}>
            <Box sx={styles.cardHeader}>
              <Box sx={styles.iconWrap}>
                <Icon path={card.icon} size={0.86} />
              </Box>
              <Typography sx={styles.cardTitle}>{card.title}</Typography>
            </Box>
            <Box sx={styles.rows}>
              {card.isEmpty ? (
                <Typography sx={styles.emptyState}>No data available</Typography>
              ) : (
                card.rows?.map((row, index) => {
                  const isLast = index === (card.rows?.length ?? 0) - 1;
                  return (
                    <Box
                      key={`row-${row.label}-${index}`}
                      sx={[
                        styles.row(isLast),
                      ]}
                    >
                      <RowText
                        text={row.label}
                        sx={styles.rowLabel}
                        tooltipSx={styles.rowTooltip}
                        tooltipArrowSx={styles.rowTooltipArrow}
                        truncateWords
                      />
                      <RowText
                        text={String(row.value)}
                        sx={styles.rowValue}
                        tooltipSx={styles.rowTooltip}
                        tooltipArrowSx={styles.rowTooltipArrow}
                      />
                    </Box>
                  );
                })
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Evidence;
