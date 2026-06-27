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
import { useTechnicalSentimentScore } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentScore';
import { useTechnicalNewsScore } from '../../../../api-hooks/technical-indicator/useTechnicalNewsScore';
import { useTechnicalEventsScore } from '../../../../api-hooks/technical-indicator/useTechnicalEventsScore';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useEvidenceStyles } from './Evidence.styles';

type EvidenceRow = {
  label: string;
  value: string;
  href?: string;
};

type EvidenceCardData = {
  title: string;
  icon: string;
  rows?: EvidenceRow[];
  isEmpty?: boolean;
};

const EMPTY_PLACEHOLDER = '-';

type EvidenceProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const MAX_LABEL_WORDS = 2;

const formatNumericScore = (score: number | null | undefined): string => {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return EMPTY_PLACEHOLDER;
  }

  const numericScore = Number(score);
  return Number.isInteger(numericScore)
    ? String(numericScore)
    : numericScore.toFixed(2);
};

const formatKeyDriverCategory = (keyDrivers: unknown): string => {
  if (!keyDrivers) return EMPTY_PLACEHOLDER;

  let parsed: unknown = keyDrivers;
  if (typeof keyDrivers === 'string') {
    try {
      parsed = JSON.parse(keyDrivers);
    } catch {
      return EMPTY_PLACEHOLDER;
    }
  }

  if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    const category = record.category;

    if (category != null && String(category).trim()) {
      return formatCategoryLabel(String(category));
    }
  }

  if (Array.isArray(parsed)) {
    const categories = parsed
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          const category = (item as Record<string, unknown>).category;
          return category != null ? String(category).trim() : '';
        }
        return '';
      })
      .filter(Boolean);

    if (categories.length > 0) {
      return categories.map((category) => formatCategoryLabel(category)).join(', ');
    }
  }

  return EMPTY_PLACEHOLDER;
};

const formatEventDate = (value: string | null | undefined): string => {
  if (!value) return EMPTY_PLACEHOLDER;
  const date = new Date(value.includes('T') ? value : `${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  });
};

const getInspectHref = (inspect: string | null | undefined): string | null => {
  const trimmed = inspect?.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
};

const formatCategoryLabel = (value: string | null | undefined): string => {
  if (!value?.trim()) return EMPTY_PLACEHOLDER;
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
};

const formatSentimentReasons = (reasons: unknown): string => {
  if (!reasons) return EMPTY_PLACEHOLDER;

  let parsed: unknown = reasons;
  if (typeof reasons === 'string') {
    try {
      parsed = JSON.parse(reasons);
    } catch {
      return reasons.trim() || EMPTY_PLACEHOLDER;
    }
  }

  if (Array.isArray(parsed)) {
    const keywords = parsed
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (typeof item === 'object' && item !== null) {
          const record = item as Record<string, unknown>;
          const text =
            record.keyword ??
            record.text ??
            record.reason ??
            record.label ??
            record.value;
          return text != null ? String(text).trim() : '';
        }
        return '';
      })
      .filter(Boolean);

    return keywords.length > 0 ? keywords.join(', ') : EMPTY_PLACEHOLDER;
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const record = parsed as Record<string, unknown>;
    const nested = record.keywords ?? record.reasons ?? record.items;
    if (nested) {
      return formatSentimentReasons(nested);
    }

    const values = Object.values(record)
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean);

    return values.length > 0 ? values.join(', ') : EMPTY_PLACEHOLDER;
  }

  return EMPTY_PLACEHOLDER;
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
  const { stockId, dataTicker, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && Boolean(dataTicker) && !isStockLoading;

  const { data = [], isLoading: isTechnicalLoading } = useTechnicalSentimentDaily(stockId, 1, {
    enabled: canFetchStockData,
  });
  const { data: sentimentScoreData = [], isLoading: isSentimentScoreLoading } =
    useTechnicalSentimentScore(stockId, 1, {
      enabled: canFetchStockData,
    });
  const { data: newsScoreData = [], isLoading: isNewsScoreLoading } =
    useTechnicalNewsScore(stockId, 1, {
      enabled: canFetchStockData,
    });
  const { data: eventsScoreData = [], isLoading: isEventsScoreLoading } =
    useTechnicalEventsScore(stockId, 1, {
      enabled: canFetchStockData,
    });

  const record = data?.[0];
  const sentimentScoreRecord = sentimentScoreData?.[0];
  const newsScoreRecord = newsScoreData?.[0];
  const eventsScoreRecord = eventsScoreData?.[0];
  const isLoading =
    isStockLoading ||
    (canFetchStockData &&
      (isTechnicalLoading ||
        isSentimentScoreLoading ||
        isNewsScoreLoading ||
        isEventsScoreLoading));

  const hasSentimentScoreData = Boolean(
    sentimentScoreRecord &&
      Number(sentimentScoreRecord.stock_id) === Number(stockId) &&
      (sentimentScoreRecord.final_sentiment_score != null ||
        sentimentScoreRecord.final_sentiment_label?.trim() ||
        sentimentScoreRecord.positive_count != null ||
        sentimentScoreRecord.negative_count != null ||
        sentimentScoreRecord.sentiment_reasons)
  );

  const hasNewsScoreData = Boolean(
    newsScoreRecord &&
      Number(newsScoreRecord.stock_id) === Number(stockId) &&
      (newsScoreRecord.final_news_score != null ||
        newsScoreRecord.final_news_label?.trim() ||
        newsScoreRecord.news_count != null ||
        newsScoreRecord.key_drivers)
  );
  const hasEventsScoreData = Boolean(
    eventsScoreRecord &&
      Number(eventsScoreRecord.stock_id) === Number(stockId) &&
      (eventsScoreRecord.event_score != null ||
        eventsScoreRecord.final_event_label?.trim() ||
        eventsScoreRecord.event_type?.trim() ||
        eventsScoreRecord.inspect?.trim() ||
        eventsScoreRecord.event_date)
  );

  // Helper to format themes safely
  const capitalize = (val: string | null | undefined): string => {
    if (!val) return '';
    return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
  };

  const getSignalPrefix = (signal: string | null | undefined): string => {
    const s = (signal || '').toLowerCase();
    if (s.includes('bull')) return '▲ ';
    if (s.includes('bear')) return '▼ ';
    return '';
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

  const sentimentRows = hasSentimentScoreData
    ? [
      {
        label: 'Score',
        value: formatNumericScore(sentimentScoreRecord?.final_sentiment_score),
      },
      {
        label: 'Label',
        value: sentimentScoreRecord?.final_sentiment_label?.trim()
          ? capitalize(sentimentScoreRecord.final_sentiment_label)
          : 'Neutral',
      },
      {
        label: 'Positive',
        value:
          sentimentScoreRecord?.positive_count != null
            ? String(sentimentScoreRecord.positive_count)
            : '0',
      },
      {
        label: 'Negative',
        value:
          sentimentScoreRecord?.negative_count != null
            ? String(sentimentScoreRecord.negative_count)
            : '0',
      },
      {
        label: 'Keywords',
        value: formatSentimentReasons(sentimentScoreRecord?.sentiment_reasons),
      },
    ]
    : [];

  const newsRows = hasNewsScoreData
    ? [
      {
        label: 'Score',
        value: formatNumericScore(newsScoreRecord?.final_news_score),
      },
      {
        label: 'Label',
        value: newsScoreRecord?.final_news_label?.trim() || EMPTY_PLACEHOLDER,
      },
      {
        label: 'News Count',
        value:
          newsScoreRecord?.news_count != null
            ? String(newsScoreRecord.news_count)
            : '0',
      },
      {
        label: 'Category',
        value: formatKeyDriverCategory(newsScoreRecord?.key_drivers),
      },
    ]
    : [];

  const inspectHref = getInspectHref(eventsScoreRecord?.inspect);

  const eventRows: EvidenceRow[] = hasEventsScoreData
    ? [
      {
        label: 'Event Score',
        value: formatNumericScore(eventsScoreRecord?.event_score),
      },
      {
        label: 'Label',
        value: eventsScoreRecord?.final_event_label?.trim() || EMPTY_PLACEHOLDER,
      },
      {
        label: 'Event Type',
        value: formatCategoryLabel(eventsScoreRecord?.event_type),
      },
      {
        label: 'Inspect',
        value: inspectHref ? 'Inspect' : EMPTY_PLACEHOLDER,
        href: inspectHref ?? undefined,
      },
      {
        label: 'Event Date',
        value: formatEventDate(eventsScoreRecord?.event_date),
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
      isEmpty: !hasSentimentScoreData,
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
      isEmpty: !hasNewsScoreData,
    },
    {
      title: 'EVENT EVIDENCE',
      icon: mdiNewspaperVariantMultipleOutline,
      rows: eventRows,
      isEmpty: !hasEventsScoreData,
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
                      {row.href ? (
                        <Typography
                          component="a"
                          href={row.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          noWrap
                          sx={styles.rowLink}
                        >
                          {row.value}
                        </Typography>
                      ) : (
                        <RowText
                          text={String(row.value)}
                          sx={styles.rowValue}
                          tooltipSx={styles.rowTooltip}
                          tooltipArrowSx={styles.rowTooltipArrow}
                        />
                      )}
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
