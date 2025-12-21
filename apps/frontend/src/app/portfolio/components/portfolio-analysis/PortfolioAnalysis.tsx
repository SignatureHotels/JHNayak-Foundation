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

  // Filter and process API data directly
  const { qualityEntries, riskEntries, lastUpdated } = useMemo(() => {
    if (!portfolioAiAnalysis || !Array.isArray(portfolioAiAnalysis)) {
      return {
        qualityEntries: [],
        riskEntries: [],
        lastUpdated: null,
      };
    }

    // 1. Find the latest timestamp across ALL entries
    const timestamps = portfolioAiAnalysis
      .map((item) => (item.created_at ? new Date(item.created_at) : null))
      .filter((date): date is Date => date !== null && !isNaN(date.getTime()));

    const lastUpdated =
      timestamps.length > 0
        ? new Date(Math.max(...timestamps.map((d) => d.getTime())))
        : null;

    // 2. Filter data to only include the "latest batch"
    // (Entries within 60 seconds of the absolute latest timestamp, to handle batch insertion delays)
    let latestBatch = portfolioAiAnalysis;
    if (lastUpdated) {
      const BATCH_WINDOW_MS = 60 * 1000; // 1 minute window
      latestBatch = portfolioAiAnalysis.filter((item) => {
        if (!item.created_at) return false;
        const itemDate = new Date(item.created_at);
        return Math.abs(lastUpdated.getTime() - itemDate.getTime()) < BATCH_WINDOW_MS;
      });
    }

    // 3. Filter QUALITY entries from the latest batch
    const qualityEntries = latestBatch.filter((item) =>
      item.analysis_category?.toUpperCase().includes('QUALITY')
    );

    // 4. Filter RISK entries from the latest batch
    const riskEntries = latestBatch.filter((item) =>
      item.analysis_category?.toUpperCase().includes('RISK')
    );

    return {
      qualityEntries,
      riskEntries,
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
            analysisData={qualityEntries}
            categoryType="QUALITY"
            emptyMessage="No quality analysis available at this time."
          />
        </Grid>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard
            title="Risks"
            analysisData={riskEntries}
            categoryType="RISK"
            emptyMessage="No risk analysis available at this time."
          />
        </Grid>
      </Grid>
    </CardLayout>
  );
};

export default PortfolioAnalysis;
