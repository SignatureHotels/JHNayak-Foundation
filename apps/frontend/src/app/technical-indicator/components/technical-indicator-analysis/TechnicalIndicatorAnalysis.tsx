import { alpha, Box, CircularProgress, Typography } from '@mui/material';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useTechnicalIndicatorAnalysis } from '../../../../api-hooks/technical-indicator/useTechnicalIndicatorAnalysis';
import { getTechnicalIndicatorPalette, TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useTechnicalIndicatorAnalysisStyles } from './TechnicalIndicatorAnalysis.styles';

type TechnicalIndicatorAnalysisProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const formatValue = (metric: string, val: number | null | undefined): string => {
  if (val === null || val === undefined) return '-';
  const num = Number(val);
  if (isNaN(num)) return String(val);

  const lowerMetric = metric.toLowerCase();
  if (
    lowerMetric.includes('sma') ||
    lowerMetric.includes('ema') ||
    lowerMetric.includes('bollinger upper') ||
    lowerMetric.includes('bollinger middle') ||
    lowerMetric.includes('bollinger lower') ||
    lowerMetric.includes('supertrend') ||
    lowerMetric.includes('macd line') ||
    lowerMetric.includes('macd signal') ||
    lowerMetric.includes('macd histogram')
  ) {
    return `$${num.toFixed(2)}`;
  }
  if (lowerMetric.includes('volume') || lowerMetric.includes('ratio')) {
    return `${num.toFixed(2)}x`;
  }
  if (lowerMetric.includes('%') || lowerMetric.includes('percent') || lowerMetric.includes('change %')) {
    return `${num.toFixed(2)}%`;
  }
  return num.toFixed(2);
};

const TechnicalIndicatorAnalysis = ({
  colorMode,
}: TechnicalIndicatorAnalysisProps) => {
  const styles = useTechnicalIndicatorAnalysisStyles(colorMode);
  const colors = getTechnicalIndicatorPalette(colorMode);
  const { stockId } = useStockFromTicker();

  const { data: rows = [], isLoading, error } = useTechnicalIndicatorAnalysis(stockId);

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
                <Box component="th" sx={styles.headCell}>
                  Metric
                </Box>
                <Box component="th" sx={styles.headCell}>
                  Value
                </Box>
                <Box component="th" sx={styles.headCell}>
                  Interpretation
                </Box>
                <Box component="th" sx={styles.headCell}>
                  Status
                </Box>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={`${row.metric}-${idx}`}>
                  <Box component="td" sx={styles.bodyCell}>
                    {row.metric}
                  </Box>
                  <Box component="td" sx={styles.bodyCell}>
                    {formatValue(row.metric || '', row.value)}
                  </Box>
                  <Box component="td" sx={styles.mutedCell}>
                    {row.interpretation}
                  </Box>
                  <Box component="td" sx={styles.bodyCell}>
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
