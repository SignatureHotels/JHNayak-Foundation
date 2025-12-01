import { Grid, Typography } from '@mui/material';
import { PortfolioAnalysisCard } from './';
import { CardLayout } from '../../../../components/card-layout';
import {
  SectionHeader,
  LoadingFallbackComponents,
} from '../../../../components';
import Icon from '@mdi/react';
import { mdiCircleMedium } from '@mdi/js';
import { usePortfolioAnalysisStyles } from './PortfolioAnalysis.styles';
import { usePortfolioAiAnalysis } from '../../../../api-hooks/portfolio/usePortfolioAiAnalysis';
import { useMemo } from 'react';
import { formatTimeAgo } from '../../../../utils';

const PortfolioAnalysis = () => {
  const styles = usePortfolioAnalysisStyles();
  const {
    data: portfolioAiAnalysis,
    isLoading,
    error,
  } = usePortfolioAiAnalysis(1);

  // Process AI Analysis data: filter by category and parse into points
  const { qualitiesPoints, risksPoints, lastUpdated } = useMemo(() => {
    if (!portfolioAiAnalysis || !Array.isArray(portfolioAiAnalysis)) {
      return {
        qualitiesPoints: [],
        risksPoints: [],
        lastUpdated: null,
      };
    }

    // Helper function to parse entries into points
    const parseEntriesIntoPoints = (
      entries: typeof portfolioAiAnalysis,
      categoryType: 'QUALITY' | 'RISK'
    ): string[] => {
      return entries
        .map((item) => {
          const categoryName =
            item.analysis_category?.replace(`${categoryType}:`, '').trim() ||
            '';
          const text = item.analysis_text || '';

          if (!text.trim()) {
            return null;
          }

          // Check if text already contains the heading
          const headingPattern = `**Portfolio ${
            categoryType === 'QUALITY' ? 'Quality' : 'Risk'
          }:`;
          if (text.includes(headingPattern)) {
            // Text already has the heading, use it as is
            return text;
          }

          // Format as: **Portfolio Quality/Risk: CategoryName**\nText
          const heading = `**Portfolio ${
            categoryType === 'QUALITY' ? 'Quality' : 'Risk'
          }: ${categoryName}**`;
          return `${heading}\n${text}`;
        })
        .filter((point): point is string => point !== null);
    };

    // Filter QUALITY entries
    const qualityEntries = portfolioAiAnalysis.filter((item) =>
      item.analysis_category?.startsWith('QUALITY:')
    );
    const qualitiesPoints = parseEntriesIntoPoints(qualityEntries, 'QUALITY');

    // Filter RISK entries
    const riskEntries = portfolioAiAnalysis.filter((item) =>
      item.analysis_category?.startsWith('RISK:')
    );
    const risksPoints = parseEntriesIntoPoints(riskEntries, 'RISK');

    // Find the most recent created_at timestamp
    const timestamps = portfolioAiAnalysis
      .map((item) => (item.created_at ? new Date(item.created_at) : null))
      .filter((date): date is Date => date !== null && !isNaN(date.getTime()));

    const lastUpdated =
      timestamps.length > 0
        ? new Date(Math.max(...timestamps.map((d) => d.getTime())))
        : null;

    return {
      qualitiesPoints,
      risksPoints,
      lastUpdated,
    };
  }, [portfolioAiAnalysis]);

  const updatedText = lastUpdated ? formatTimeAgo(lastUpdated) : 'Just now';

  if (isLoading) {
    return (
      <CardLayout variant="grey" sx={styles.cardLayout}>
        <SectionHeader
          title="Portfolio Analysis"
          innerHeader
          rightComponent={
            <Typography
              variant="body2"
              color="greenText"
              sx={styles.updatedText}
            >
              <Icon path={mdiCircleMedium} size={1} color={styles.iconColor} />
              Loading...
            </Typography>
          }
        />
        <Grid container spacing={2} sx={styles.gridContainer}>
          <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
            <LoadingFallbackComponents />
          </Grid>
          <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
            <LoadingFallbackComponents />
          </Grid>
        </Grid>
      </CardLayout>
    );
  }

  if (error) {
    return (
      <CardLayout variant="grey" sx={styles.cardLayout}>
        <SectionHeader
          title="Portfolio Analysis"
          innerHeader
          rightComponent={
            <Typography
              variant="body2"
              color="greenText"
              sx={styles.updatedText}
            >
              <Icon path={mdiCircleMedium} size={1} color={styles.iconColor} />
              Error
            </Typography>
          }
        />
        <Grid container spacing={2} sx={styles.gridContainer}>
          <Grid size={{ xs: 12 }}>
            <Typography
              variant="body2"
              color="error"
              sx={styles.errorContainer}
            >
              Failed to load portfolio analysis
            </Typography>
          </Grid>
        </Grid>
      </CardLayout>
    );
  }

  return (
    <CardLayout variant="grey" sx={styles.cardLayout}>
      <SectionHeader
        title="Portfolio Analysis"
        innerHeader
        rightComponent={
          <Typography variant="body2" color="greenText" sx={styles.updatedText}>
            <Icon path={mdiCircleMedium} size={1} color={styles.iconColor} />
            Updated {updatedText}
          </Typography>
        }
      />
      <Grid container spacing={2} sx={styles.gridContainer}>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard
            title="Qualities"
            points={qualitiesPoints}
            emptyMessage="No quality analysis available at this time."
          />
        </Grid>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard
            title="Risks"
            points={risksPoints}
            emptyMessage="No risk analysis available at this time."
          />
        </Grid>
      </Grid>
    </CardLayout>
  );
};

export default PortfolioAnalysis;
