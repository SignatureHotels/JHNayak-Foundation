import { alpha, Box, CircularProgress, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useTechnicalIndicatorAnalysis } from '../../../../api-hooks/technical-indicator/useTechnicalIndicatorAnalysis';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { formatAmount, formatCurrency } from '../../../../utils';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useTechnicalIndicatorAnalysisStyles } from './TechnicalIndicatorAnalysis.styles';

type TechnicalIndicatorAnalysisProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const isCurrencyMetric = (metric: string): boolean => {
  const lowerMetric = metric.toLowerCase();

  return (
    /\b(sma|ema|vwap|atr|supertrend)\b/.test(lowerMetric) ||
    lowerMetric.includes('bollinger') ||
    lowerMetric.includes('macd line') ||
    lowerMetric.includes('macd signal') ||
    lowerMetric.includes('macd histogram') ||
    lowerMetric.includes('pivot') ||
    lowerMetric.includes('support') ||
    lowerMetric.includes('resistance')
  );
};

const isPercentMetric = (metric: string): boolean => {
  const lowerMetric = metric.toLowerCase();

  return (
    lowerMetric.includes('%') ||
    lowerMetric.includes('percent') ||
    lowerMetric.includes('change %') ||
    /\broc\b/.test(lowerMetric)
  );
};

const isRatioMetric = (metric: string): boolean => {
  const lowerMetric = metric.toLowerCase();

  return (
    (lowerMetric.includes('volume') && !lowerMetric.includes('confirmation')) ||
    lowerMetric.includes('ratio')
  );
};

const getStatusRank = (status: string | null | undefined): number => {
  const s = (status || '').toLowerCase();
  if (s.includes('bull')) return 0;
  if (s.includes('bear')) return 1;
  return 2;
};

const formatValue = (
  metric: string,
  val: number | null | undefined,
  currencyCode?: string
): string => {
  if (val === null || val === undefined) return '-';
  const num = Number(val);
  if (isNaN(num)) return String(val);

  if (isPercentMetric(metric)) {
    return `${formatAmount(num, 2)}%`;
  }

  if (isRatioMetric(metric)) {
    return `${formatAmount(num, 2)}x`;
  }

  if (isCurrencyMetric(metric)) {
    return formatCurrency(num, 2, currencyCode);
  }

  return formatAmount(num, 2);
};

const TechnicalIndicatorAnalysis = ({
  colorMode,
}: TechnicalIndicatorAnalysisProps) => {
  const styles = useTechnicalIndicatorAnalysisStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId, stockData, dataTicker } = useStockFromTicker();
  const { data: chartMeta } = useStockChartMetadata(
    dataTicker,
    !!dataTicker
  );
  const displayCurrency = useMemo(
    () => stockData?.local_currency || chartMeta?.local_currency,
    [chartMeta?.local_currency, stockData?.local_currency]
  );

  const { data: rows = [], isLoading, error } = useTechnicalIndicatorAnalysis(stockId);

  const sortedRows = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const statusDiff = getStatusRank(a.status) - getStatusRank(b.status);
        if (statusDiff !== 0) return statusDiff;

        const orderA = a.sort_order ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.sort_order ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;

        return (a.metric || '').localeCompare(b.metric || '');
      }),
    [rows]
  );

  const getStatusStyle = (status: string | null | undefined) => {
    const s = (status || '').toLowerCase();
    if (s.includes('bull')) {
      return {
        border: `1px solid ${alpha(colors.bullish, 0.9)}`,
        backgroundColor: alpha(colors.bullish, colorMode === 'light' ? 0.1 : 0.22),
        color: colors.bullish,
      };
    }
    if (s.includes('bear')) {
      return {
        border: `1px solid ${alpha(colors.bearish, 0.9)}`,
        backgroundColor: alpha(colors.bearish, colorMode === 'light' ? 0.1 : 0.22),
        color: colors.bearish,
      };
    }
    return {
      border: `1px solid ${alpha(colors.textMuted, 0.9)}`,
      backgroundColor: alpha(colors.textMuted, colorMode === 'light' ? 0.1 : 0.22),
      color: colors.textMuted,
    };
  };

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>Technical Indicator Analysis</Typography>
      <Box sx={styles.card}>
        {isLoading ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: 200,
            }}
          >
            <CircularProgress size={32} sx={{ color: colors.accent }} />
          </Box>
        ) : error ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: 200,
            }}
          >
            <Typography sx={{ color: colors.bearish, fontSize: '0.88rem' }}>
              Failed to load analysis data
            </Typography>
          </Box>
        ) : rows.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: 200,
            }}
          >
            <Typography sx={{ color: colors.textMuted, fontSize: '0.88rem' }}>
              No indicator analysis available
            </Typography>
          </Box>
        ) : (
          <Box component="table" sx={styles.table}>
            <thead>
              <tr>
                <Box component="th" sx={[styles.headCell, styles.metricHeadCell]}>
                  Metric
                </Box>
                <Box component="th" sx={[styles.headCell, styles.valueHeadCell]}>
                  Value
                </Box>
                <Box
                  component="th"
                  sx={[styles.headCell, styles.interpretationHeadCell]}
                >
                  Interpretation
                </Box>
                <Box component="th" sx={[styles.headCell, styles.statusHeadCell]}>
                  Status
                </Box>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row, idx) => (
                <tr key={`${row.metric}-${idx}`}>
                  <Box component="td" sx={[styles.bodyCell, styles.metricCell]}>
                    {row.metric}
                  </Box>
                  <Box component="td" sx={[styles.bodyCell, styles.valueCell]}>
                    {formatValue(row.metric || '', row.value, displayCurrency)}
                  </Box>
                  <Box component="td" sx={styles.interpretationCell}>
                    {row.interpretation}
                  </Box>
                  <Box component="td" sx={[styles.bodyCell, styles.statusCell]}>
                    <Box sx={[styles.statusPill, getStatusStyle(row.status)]}>
                      {row.status}
                    </Box>
                  </Box>
                </tr>
              ))}
            </tbody>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default TechnicalIndicatorAnalysis;
