import { Box, Typography, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { usePortfolioSummary } from '../../api-hooks/portfolio/usePortfolioSummary';
import { useMemo } from 'react';

interface MetricProps {
  label: string;
  value: string;
  change?: string;
  isPositive?: boolean;
}

const useUserRevenueStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0, 2),
    },
    metric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.6),
      lineHeight: 1.2,
    },
    metricValue: {
      color: themeColors.white,
      lineHeight: 1.2,
    },
    metricChange: (isPositive: boolean) => ({
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      color: isPositive ? themeColors.green : themeColors.red,
      lineHeight: 1.2,
    }),
    metricRow: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
  };
};

const Metric = ({ label, value, change, isPositive }: MetricProps) => {
  const styles = useUserRevenueStyles();

  return (
    <Box sx={styles.metric}>
      <Typography variant="caption" sx={styles.metricLabel}>
        {label}
      </Typography>
      <Box sx={styles.metricRow}>
        <Typography variant="body1" sx={styles.metricValue}>
          {value}
        </Typography>
        {change && (
          <Typography variant="caption" sx={styles.metricChange(isPositive ?? true)}>
            {change}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

const UserRevenue = () => {
  const styles = useUserRevenueStyles();
  const { data: portfolioSummary, isLoading } = usePortfolioSummary(1);

  const metrics = useMemo(() => {
    console.log('portfolioSummary', portfolioSummary);
    if (!portfolioSummary || portfolioSummary.length === 0) {
      console.log('portfolioSummary is empty');
      return [
        { label: 'Total Value', value: '$0', change: undefined },
        { label: 'Daily P/L', value: '$0', change: '0%', isPositive: true },
        { label: 'Your Revenue', value: '$0', change: '0%', isPositive: true },
        { label: 'Sentiment', value: '0', change: undefined },
      ];
    }

    const summary = portfolioSummary[0];

    console.log('summary', summary);
    /** API may send numbers as strings, or invalid/Infinity; toFixed throws on non-finite values. */
    const toFiniteNumber = (value: unknown): number | null => {
      console.log('toFiniteNumber value', value);
      if (value == null || value === '') return null;
      console.log('toFiniteNumber value is not null or empty');
      const n =
        typeof value === 'bigint'
          ? Number(value)
          : typeof value === 'number'
            ? value
            : Number(value);
      console.log('toFiniteNumber n', n);
      console.log('toFiniteNumber Number.isFinite(n)', Number.isFinite(n));
      return Number.isFinite(n) ? n : null;
    };

    // Format currency values (API may send decimals as strings)
    const formatCurrency = (value: unknown) => {
      console.log('formatCurrency value', value);
      const n = toFiniteNumber(value);
      console.log('formatCurrency n', n);
      if (n === null) return '$0';
      const absValue = Math.abs(n);
      console.log('formatCurrency absValue', absValue);
      if (absValue >= 1e9) {
        console.log('formatCurrency 1e9', (n / 1e9).toFixed(2));
        return `$${(n / 1e9).toFixed(2)}B`;
      } else if (absValue >= 1e6) {
        console.log('formatCurrency 1e6', (n / 1e6).toFixed(1));
        return `$${(n / 1e6).toFixed(1)}M`;
      } else if (absValue >= 1e3) {
        console.log('formatCurrency 1e3', (n / 1e3).toFixed(0));
        return `$${(n / 1e3).toFixed(0)}K`;
      }
      console.log('formatCurrency n.toFixed(0)', n.toFixed(0));
      return `$${n.toFixed(0)}`;
    };

    // Format percentage
    const formatPercentage = (value: unknown) => {
      console.log('formatPercentage value', value);
      const n = toFiniteNumber(value);
      console.log('formatPercentage n', n);
      if (n === null) return '0%';
      console.log('formatPercentage Math.abs(n)', Math.abs(n));
      console.log('formatPercentage Math.abs(n).toFixed(0)', Math.abs(n).toFixed(0));
      console.log('formatPercentage `${Math.abs(n).toFixed(0)}%${n >= 0 ? "↑" : "↓"}`', `${Math.abs(n).toFixed(0)}%${n >= 0 ? "↑" : "↓"}`);
      return `${Math.abs(n).toFixed(0)}%${n >= 0 ? '↑' : '↓'}`;
    };

    const formatSentiment = (value: unknown) => {
      console.log('formatSentiment value', value);
      const n = toFiniteNumber(value);
      console.log('formatSentiment n', n);
      console.log('formatSentiment n.toFixed(2)', n?.toFixed(2));
      return n === null ? '0.00' : n?.toFixed(2);
    };

    console.log('summary.daily_profit_loss_usd', summary.daily_profit_loss_usd);
    const dailyPL = toFiniteNumber(summary.daily_profit_loss_usd) ?? 0;
    console.log('dailyPL', dailyPL);
    const totalReturnPct = toFiniteNumber(summary.total_return_pct) ?? 0;
    console.log('totalReturnPct', totalReturnPct);
    const isPLPositive = dailyPL >= 0;
    console.log('isPLPositive', isPLPositive);
    const isRevenuePositive = totalReturnPct >= 0;
    console.log('isRevenuePositive', isRevenuePositive);

    console.log('metrics', metrics);
    return [
      {
        label: 'Total Value',
        value: formatCurrency(summary.total_value_usd),
        change: undefined,
      },
      {
        label: 'Daily P/L',
        value: formatCurrency(dailyPL),
        change: formatPercentage(totalReturnPct),
        isPositive: isPLPositive,
      },
      {
        label: 'Your Revenue',
        value: formatCurrency(summary.total_value_usd),
        change: formatPercentage(totalReturnPct),
        isPositive: isRevenuePositive,
      },
      {
        label: 'Sentiment',
        value: formatSentiment(summary.sentiment_index),
        change: undefined,
      },
    ];
  }, [portfolioSummary]);

  if (isLoading) {
    return (
      <Box sx={styles.container}>
        <Typography variant="body2" sx={{ color: alpha(themeColors.white, 0.5) }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={styles.container}>
      {metrics.map((metric) => (
        <Metric
          key={metric.label}
          label={metric.label}
          value={metric.value}
          change={metric.change}
          isPositive={metric.isPositive}
        />
      ))}
    </Box>
  );
};

export default UserRevenue;
