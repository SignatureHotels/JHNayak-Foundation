import { Grid, Typography, Stack } from '@mui/material';
import { PortfolioCard } from './';
import { usePortfolioCardFlexStyles } from './PortfolioCard.styles';
import { usePortfolioSummary } from '../../../../api-hooks/portfolio/usePortfolioSummary';
import { useMemo } from 'react';
import {
  formatCurrencyCompact,
  formatPercentage,
  formatPercentageChange,
  formatNumber,
} from '../../../../utils';
import Icon from '@mdi/react';
import { mdiTrendingUp, mdiTrendingDown } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { PortfolioSummary } from '@ef-workspace/shared-utility';

const PortfolioCardFlex = () => {
  const styles = usePortfolioCardFlexStyles();
  const {
    data: portfolioSummaryData,
    isLoading,
    error,
  } = usePortfolioSummary(1);

  // Get the first summary item using API data directly
  const summary = useMemo<PortfolioSummary | null>(() => {
    if (
      !portfolioSummaryData ||
      !Array.isArray(portfolioSummaryData) ||
      portfolioSummaryData.length === 0
    ) {
      return null;
    }
    return portfolioSummaryData[0];
  }, [portfolioSummaryData]);

  // Format values
  const portfolioValue = summary?.total_value_usd
    ? formatCurrencyCompact(summary.total_value_usd, 1)
    : '$0';

  const dailyProfitLossValue =
    summary?.daily_profit_loss_usd !== undefined
      ? summary.daily_profit_loss_usd
      : 0;
  const totalValueUsd =
    summary?.total_value_usd !== undefined ? summary.total_value_usd : 0;
  const dailyProfitLoss = formatCurrencyCompact(
    Math.abs(dailyProfitLossValue),
    1
  );
  const dailyProfitLossSign = dailyProfitLossValue >= 0 ? '+' : '-';
  const dailyProfitLossPercentage =
    totalValueUsd !== 0
      ? formatPercentageChange((dailyProfitLossValue / totalValueUsd) * 100, 0)
      : '0%';

  const totalReturns = summary?.total_return_pct
    ? formatPercentage(summary.total_return_pct, 0)
    : '0%';

  const sentimentIndex = summary?.sentiment_index
    ? formatNumber(summary.sentiment_index, 2)
    : '0.00';
  const sentimentVariant: 'positive' | 'negative' | 'neutral' =
    summary?.sentiment_index !== undefined
      ? summary.sentiment_index > 0.5
        ? 'positive'
        : summary.sentiment_index < -0.5
        ? 'negative'
        : 'neutral'
      : 'neutral';
  const sentimentLabel =
    summary?.sentiment_index !== undefined
      ? summary.sentiment_index > 0.5
        ? 'Positive'
        : summary.sentiment_index < -0.5
        ? 'Negative'
        : 'Neutral'
      : 'Neutral';

  const holdings = summary?.holdings ? formatNumber(summary.holdings, 0) : '0';
  const sectorCount = summary?.sector_count
    ? formatNumber(summary.sector_count, 0)
    : '0';

  // Determine variant for daily profit/loss
  const dailyProfitLossVariant: 'positive' | 'negative' | 'neutral' =
    summary?.daily_profit_loss_usd !== undefined
      ? summary.daily_profit_loss_usd >= 0
        ? 'positive'
        : 'negative'
      : 'neutral';

  // Determine variant for total returns
  const totalReturnsVariant: 'positive' | 'negative' | 'neutral' =
    summary?.total_return_pct !== undefined
      ? summary.total_return_pct >= 0
        ? 'positive'
        : 'negative'
      : 'neutral';

  // Show loading state
  if (isLoading) {
    return (
      <Grid container spacing={2} sx={styles.gridContainer}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Grid
            key={i}
            size={{
              xs: 12,
              sm: 6,
              md: 4,
              lg: i <= 3 ? 2 : 3,
              xl: i <= 3 ? 2 : 3,
            }}
          >
            <PortfolioCard title="..." content="Loading..." />
          </Grid>
        ))}
      </Grid>
    );
  }

  // Show error state or empty data
  if (error || !summary) {
    return (
      <Grid container spacing={2} sx={styles.gridContainer}>
        <Grid size={{ xs: 12 }}>
          <PortfolioCard
            title="No Data"
            content="Unable to load portfolio summary"
          />
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2} sx={styles.gridContainer}>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard title={portfolioValue} content="Your Portfolio" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard
          titleVariant={dailyProfitLossVariant}
          title={`${dailyProfitLossSign}${dailyProfitLoss}`}
          titleSubtext={
            <Stack direction="row" spacing={0.5} sx={styles.titleSubtextStack}>
              <Typography
                variant="body2"
                sx={styles.subtextText}
                color={
                  dailyProfitLossVariant === 'positive'
                    ? 'greenText'
                    : dailyProfitLossVariant === 'negative'
                    ? 'redText'
                    : 'whiteText'
                }
              >
                {dailyProfitLossPercentage}
              </Typography>
              <Icon
                path={
                  dailyProfitLossVariant === 'positive'
                    ? mdiTrendingUp
                    : dailyProfitLossVariant === 'negative'
                    ? mdiTrendingDown
                    : mdiTrendingUp
                }
                size={1}
                color={
                  dailyProfitLossVariant === 'positive'
                    ? themeColors.green
                    : dailyProfitLossVariant === 'negative'
                    ? themeColors.red
                    : themeColors.white
                }
              />
            </Stack>
          }
          content="Daily Profit/Loss"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2, xl: 2 }}>
        <PortfolioCard
          titleVariant={totalReturnsVariant}
          title={totalReturns}
          content="Total Returns"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}>
        <PortfolioCard
          titleVariant={sentimentVariant}
          title={sentimentIndex}
          titleSubtext={sentimentLabel}
          content="Sentiment Index"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}>
        <PortfolioCard
          title={holdings}
          titleSubtext={`${sectorCount}+ Sector`}
          content="Holdings"
        />
      </Grid>
    </Grid>
  );
};

export default PortfolioCardFlex;
