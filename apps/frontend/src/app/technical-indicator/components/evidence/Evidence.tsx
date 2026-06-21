import Icon from '@mdi/react';
import { alpha, Box, CircularProgress, Typography } from '@mui/material';
import {
  mdiChartLineVariant,
  mdiEyeOutline,
  mdiMessageOutline,
  mdiNewspaperVariantMultipleOutline,
  mdiNewspaperVariantOutline,
} from '@mdi/js';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalSentimentDaily } from '../../../../api-hooks/technical-indicator/useTechnicalSentimentDaily';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useEvidenceStyles } from './Evidence.styles';

type EvidenceProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const Evidence = ({ colorMode }: EvidenceProps) => {
  const styles = useEvidenceStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId } = useStockFromTicker();

  // Fetch the latest 1 day of data
  const { data = [], isLoading, error } = useTechnicalSentimentDaily(stockId, 1);
  const record = data?.[0];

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

    const count = themes.length;
    const list = themes.slice(0, 2).map(t => {
      return t.length > 15 ? t.slice(0, 15) + '...' : t;
    }).join(', ');

    return `${count} (${list}${themes.length > 2 ? '...' : ''})`;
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
      value: record ? `${getSignalPrefix(record.tech_signal)}${capitalize(record.tech_signal)} (${record.tech_score ?? 0}/100)` : '-',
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
      value: record?.sent_mentions ?? '0',
    },
    {
      label: 'Trending',
      value: record?.sent_trending != null ? `${Number(record.sent_trending).toFixed(1)}x` : '0.0x',
    },
    {
      label: 'Themes',
      value: record ? formatThemesValue(record.sent_themes) : '0',
    },
  ];  // All cards collection (Live + Mock)
  const cards = [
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
      rows: [
        { label: 'Score', value: '$275.5 B' },
        { label: 'Article', value: '$275.5 B' },
        { label: 'News', value: '$275.5 B' },
        { label: 'Bullish Tone', value: '31.17%' },
      ],
    },
    {
      title: 'EVENT EVIDENCE',
      icon: mdiNewspaperVariantMultipleOutline,
      rows: [
        { label: 'Score', value: '$275.5 B' },
        { label: 'Earning', value: '$275.5 B' },
        { label: 'Dates', value: '$275.5 B' },
        { label: 'Inspect', value: '31.17%' },
      ],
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
              {card.rows.map((row, index) => {
                const isLast = index === card.rows.length - 1;
                return (
                  <Box
                    key={`row-${row.label}-${index}`}
                    sx={[
                      styles.row(isLast),
                    ]}
                  >
                    <Typography sx={styles.rowLabel}>{row.label}</Typography>
                    <Typography sx={styles.rowValue}>{row.value}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Evidence;
