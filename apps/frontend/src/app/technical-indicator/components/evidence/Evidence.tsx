import Icon from '@mdi/react';
import { Box, CircularProgress, Tooltip, Typography } from '@mui/material';
import {
  mdiChartLineVariant,
  mdiEyeOutline,
  mdiMessageOutline,
  mdiNewspaperVariantMultipleOutline,
  mdiNewspaperVariantOutline,
} from '@mdi/js';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalIndicatorV2 } from '../../../../api-hooks/technical-indicator/useTechnicalIndicatorV2';
import { useTechnicalSentimentScore } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentScore';
import { useTechnicalNewsScore } from '../../../../api-hooks/technical-indicator/useTechnicalNewsScore';
import { useTechnicalEventsScore } from '../../../../api-hooks/technical-indicator/useTechnicalEventsScore';
import { useTechnicalFundamentalGrades } from '../../../../api-hooks/technical-indicator/useTechnicalFundamentalGrades';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useEvidenceStyles } from './Evidence.styles';

type EvidenceRow = {
  label: string;
  value: string;
  href?: string;
  backgroundLink?: boolean;
  stacked?: boolean;
  compact?: boolean;
  tooltip?: string;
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
  shouldFetchWhenInView?: boolean;
};

const formatNumericScore = (score: number | null | undefined): string => {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return EMPTY_PLACEHOLDER;
  }

  return String(Math.round(Number(score)));
};

const formatCategoryLabel = (value: string | null | undefined): string => {
  if (!value?.trim()) return EMPTY_PLACEHOLDER;
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
};

const parseKeyDriverCategories = (keyDrivers: unknown): string[] => {
  if (!keyDrivers) return [];

  let parsed: unknown = keyDrivers;
  if (typeof keyDrivers === 'string') {
    try {
      parsed = JSON.parse(keyDrivers);
    } catch {
      return [];
    }
  }

  const rawCategories: string[] = [];

  if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    const category = record.category;

    if (category != null && String(category).trim()) {
      rawCategories.push(String(category).trim());
    }
  } else if (Array.isArray(parsed)) {
    parsed.forEach((item) => {
      if (typeof item === 'object' && item !== null) {
        const category = (item as Record<string, unknown>).category;
        if (category != null && String(category).trim()) {
          rawCategories.push(String(category).trim());
        }
      }
    });
  }

  const seen = new Set<string>();

  return rawCategories
    .filter((category) => {
      const key = category.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((category) => formatCategoryLabel(category));
};

const pickLatestByScoreDate = <
  T extends { score_date?: string | null; stock_id?: number | null },
>(
  rows: T[],
  stockId: number
): T | undefined => {
  const matchingRows = rows.filter(
    (row) => Number(row.stock_id) === Number(stockId) && row.score_date
  );

  if (matchingRows.length === 0) return undefined;

  return matchingRows.reduce((latest, row) => {
    if (!latest?.score_date || !row.score_date) return latest ?? row;
    return row.score_date > latest.score_date ? row : latest;
  });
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

const parseSentimentReasonsList = (reasons: unknown): string[] => {
  if (!reasons) return [];

  let parsed: unknown = reasons;
  if (typeof reasons === 'string') {
    try {
      parsed = JSON.parse(reasons);
    } catch {
      return reasons
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  if (Array.isArray(parsed)) {
    return parsed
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
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const record = parsed as Record<string, unknown>;
    const nested = record.keywords ?? record.reasons ?? record.items;
    if (nested) {
      return parseSentimentReasonsList(nested);
    }

    return Object.values(record)
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean);
  }

  return [];
};

const truncateText = (text: string, maxLength = 72): string => {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trimEnd()}...`;
};

const parseTextList = (value: unknown): string[] => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    try {
      return parseTextList(JSON.parse(value));
    } catch {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

const formatCompactTextItems = (
  items: string[]
): { display: string; tooltip?: string } => {
  if (items.length === 0) {
    return { display: EMPTY_PLACEHOLDER };
  }

  const fullText = items.join(', ');

  if (items.length === 1) {
    const single = items[0];
    if (single.length > 72) {
      return {
        display: truncateText(single, 72),
        tooltip: fullText,
      };
    }

    return { display: single };
  }

  const preview = truncateText(items[0], 56);

  return {
    display: `${preview} +${items.length - 1} more`,
    tooltip: fullText,
  };
};

const formatCompactDriverList = (
  value: unknown
): { display: string; tooltip?: string } =>
  formatCompactTextItems(parseTextList(value));

const formatCompactSentimentReasons = (
  reasons: unknown
): { display: string; tooltip?: string } =>
  formatCompactTextItems(parseSentimentReasonsList(reasons));

const formatCompactKeyDriverCategory = (
  keyDrivers: unknown
): { display: string; tooltip?: string } =>
  formatCompactTextItems(parseKeyDriverCategories(keyDrivers));

const formatCompactLongText = (
  value: string | null | undefined
): { display: string; tooltip?: string; compact: boolean } => {
  const text = value?.trim();
  if (!text) {
    return { display: EMPTY_PLACEHOLDER, compact: false };
  }

  const commaSeparatedItems = text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (commaSeparatedItems.length > 1) {
    const compact = formatCompactTextItems(commaSeparatedItems);
    return { ...compact, compact: true };
  }

  if (text.length > 72) {
    return {
      display: truncateText(text, 72),
      tooltip: text,
      compact: true,
    };
  }

  return { display: text, compact: false };
};

const toCompactEvidenceRow = (
  label: string,
  value: string,
  options?: { stacked?: boolean }
): EvidenceRow => {
  const compactValue = formatCompactLongText(value);

  if (!compactValue.compact) {
    return {
      label,
      value: compactValue.display,
      ...options,
    };
  }

  return {
    label,
    value: compactValue.display,
    stacked: options?.stacked ?? true,
    compact: true,
    tooltip: compactValue.tooltip,
  };
};

const formatScoreGrade = (
  score: number | null | undefined,
  grade: string | null | undefined
): string => {
  const scoreText = formatNumericScore(score);
  const gradeText = grade?.trim();

  if (scoreText === EMPTY_PLACEHOLDER && !gradeText) {
    return EMPTY_PLACEHOLDER;
  }

  if (scoreText !== EMPTY_PLACEHOLDER && gradeText) {
    return `${scoreText} / ${gradeText}`;
  }

  return gradeText || scoreText;
};

type RowTextProps = {
  text: string;
  sx: object;
};

const RowText = ({ text, sx }: RowTextProps) => (
  <Typography sx={sx}>{String(text)}</Typography>
);

const Evidence = ({
  colorMode,
  shouldFetchWhenInView = false,
}: EvidenceProps) => {
  const styles = useEvidenceStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId, isLoading: isStockLoading } = useStockFromTicker();
  const canFetchStockData = Boolean(stockId) && !isStockLoading;

  const {
    data = [],
    isLoading: isTechnicalLoading,
    ref,
    inView,
  } = useTechnicalIndicatorV2(stockId, 1, shouldFetchWhenInView, {
    enabled: canFetchStockData,
  });
  const sectionFetchEnabled =
    canFetchStockData && (!shouldFetchWhenInView || inView);
  const { data: sentimentScoreData = [], isLoading: isSentimentScoreLoading } =
    useTechnicalSentimentScore(stockId, 1, false, {
      enabled: sectionFetchEnabled,
    });
  const { data: newsScoreData = [], isLoading: isNewsScoreLoading } =
    useTechnicalNewsScore(stockId, 1, false, {
      enabled: sectionFetchEnabled,
    });
  const { data: eventsScoreData = [], isLoading: isEventsScoreLoading } =
    useTechnicalEventsScore(stockId, 1, false, {
      enabled: sectionFetchEnabled,
    });
  const {
    data: fundamentalGradesData = [],
    isLoading: isFundamentalGradesLoading,
  } = useTechnicalFundamentalGrades(stockId, 1, false, {
    enabled: sectionFetchEnabled,
  });

  const record = data?.[0];
  const sentimentScoreRecord = pickLatestByScoreDate(sentimentScoreData, stockId);
  const newsScoreRecord = pickLatestByScoreDate(newsScoreData, stockId);
  const eventsScoreRecord = pickLatestByScoreDate(eventsScoreData, stockId);
  const fundamentalGradeRecord = fundamentalGradesData[0];
  const isLoading =
    isStockLoading ||
    (canFetchStockData &&
      (isTechnicalLoading ||
        isSentimentScoreLoading ||
        isNewsScoreLoading ||
        isEventsScoreLoading ||
        isFundamentalGradesLoading));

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
  const hasFundamentalData = Boolean(
    fundamentalGradeRecord &&
      Number(fundamentalGradeRecord.stock_id) === Number(stockId) &&
      (fundamentalGradeRecord.final_score != null ||
        fundamentalGradeRecord.grade?.trim() ||
        fundamentalGradeRecord.sector?.trim() ||
        fundamentalGradeRecord.sub_sector?.trim() ||
        fundamentalGradeRecord.positive_drivers ||
        fundamentalGradeRecord.negative_drivers)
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
      <Box ref={ref} sx={styles.container}>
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

  const technicalRows: EvidenceRow[] = [
    toCompactEvidenceRow(
      'Signal',
      record
        ? `${getSignalPrefix(record.tech_signal)}${capitalize(record.tech_signal)} (${Math.round(Number(record.technical_score ?? 0) * 100)}/100)`
        : '-'
    ),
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
      value: record?.tech_rsi != null ? String(Math.round(Number(record.tech_rsi))) : '-',
    },
    {
      label: 'Volume',
      value: record?.tech_volume != null ? `${Math.round(Number(record.tech_volume))}x avg` : '-',
    },
  ];

  const sentimentKeywords = formatCompactSentimentReasons(
    sentimentScoreRecord?.sentiment_reasons
  );

  const sentimentRows: EvidenceRow[] = hasSentimentScoreData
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
        value: sentimentKeywords.display,
        stacked: true,
        compact: sentimentKeywords.display !== EMPTY_PLACEHOLDER,
        tooltip: sentimentKeywords.tooltip,
      },
    ]
    : [];

  const newsCategory = formatCompactKeyDriverCategory(
    newsScoreRecord?.key_drivers
  );

  const newsRows: EvidenceRow[] = hasNewsScoreData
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
        value: newsCategory.display,
        stacked: true,
        compact: newsCategory.display !== EMPTY_PLACEHOLDER,
        tooltip: newsCategory.tooltip,
      },
    ]
    : [];

  const fundamentalRows: EvidenceRow[] = hasFundamentalData
    ? (() => {
      const positiveDrivers = formatCompactDriverList(
        fundamentalGradeRecord?.positive_drivers
      );
      const negativeDrivers = formatCompactDriverList(
        fundamentalGradeRecord?.negative_drivers
      );

      return [
        {
          label: 'Score/Grade',
          value: formatScoreGrade(
            fundamentalGradeRecord?.final_score,
            fundamentalGradeRecord?.grade
          ),
        },
        {
          label: 'Sector',
          value: fundamentalGradeRecord?.sector?.trim() || EMPTY_PLACEHOLDER,
        },
        {
          label: 'Positive Drivers',
          value: positiveDrivers.display,
          stacked: true,
          compact: true,
          tooltip: positiveDrivers.tooltip,
        },
        {
          label: 'Negative Drivers',
          value: negativeDrivers.display,
          stacked: true,
          compact: true,
          tooltip: negativeDrivers.tooltip,
        },
      ];
    })()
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
        href: inspectHref ?? undefined,
        backgroundLink: Boolean(inspectHref),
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
      rows: fundamentalRows,
      isEmpty: !hasFundamentalData,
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
    <Box ref={ref} sx={styles.container}>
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
                        ...(row.stacked ? [styles.rowStacked] : []),
                      ]}
                    >
                      <RowText
                        text={row.label}
                        sx={row.stacked ? styles.rowLabelStacked : styles.rowLabel}
                      />
                      {row.href ? (
                        <Typography
                          component="a"
                          href={row.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={
                            row.backgroundLink
                              ? styles.rowBackgroundLink
                              : styles.rowLink
                          }
                        >
                          {row.value}
                        </Typography>
                      ) : (
                        (() => {
                          const valueSx = row.compact
                            ? styles.rowValueCompact
                            : row.stacked
                              ? styles.rowValueStacked
                              : styles.rowValue;
                          const valueNode = (
                            <RowText text={String(row.value)} sx={valueSx} />
                          );

                          if (!row.tooltip) {
                            return valueNode;
                          }

                          return (
                            <Tooltip
                              title={row.tooltip}
                              arrow
                              placement="top"
                              enterTouchDelay={0}
                            >
                              <Box component="span" sx={styles.tooltipWrap}>
                                {valueNode}
                              </Box>
                            </Tooltip>
                          );
                        })()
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
