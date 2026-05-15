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
import { useMarketAiAnalysis } from '../../../../api-hooks/portfolio/useMarketAiAnalysis';
import { useMemo } from 'react';
import { formatTimeAgo } from '../../../../utils';

interface PortfolioAnalysisProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const PORTFOLIO_ANALYSIS_EMPTY_MESSAGE =
  'Portfolio analysis will be available soon. New portfolios are processed on a schedule—check back shortly.';
const MARKET_QUALITY_EMPTY = 'No quality analysis available at this time.';
const MARKET_RISK_EMPTY = 'No risk analysis available at this time.';

const PortfolioAnalysis = ({ viewMode = 'portfolio', portfolioId = 0, activeCountry = 'Global' }: PortfolioAnalysisProps) => {
  const styles = usePortfolioAnalysisStyles();
  const {
    data: portfolioAiAnalysis,
    isLoading: isPortfolioLoading,
    error: portfolioError,
    ref: portfolioRef,
  } = usePortfolioAiAnalysis(portfolioId || 0, viewMode === 'portfolio');

  const {
    data: marketAiAnalysis,
    isLoading: isMarketLoading,
    error: marketError,
    ref: marketRef,
  } = useMarketAiAnalysis(activeCountry || '', viewMode === 'market');

  const analysisData = viewMode === 'market' ? marketAiAnalysis : portfolioAiAnalysis;
  const isLoading = viewMode === 'market' ? isMarketLoading : isPortfolioLoading;
  const error = viewMode === 'market' ? marketError : portfolioError;
  const ref = viewMode === 'market' ? marketRef : portfolioRef;
  const title = viewMode === 'market' ? 'Market Analysis' : 'Portfolio Analysis';

  // Filter and process API data directly
  const { qualityEntries, riskEntries, lastUpdated } = useMemo(() => {
    if (!analysisData || !Array.isArray(analysisData)) {
      return {
        qualityEntries: [],
        riskEntries: [],
        lastUpdated: null,
      };
    }
    // ... filtering logic (unchanged)

    // 1. Process QUALITY entries
    const allQuality = (analysisData as any[]).filter((item) => {
      const cat = (item.analysis_category || '').toLowerCase();
      return cat.includes('quality');
    });

    const qualityTimestamps = allQuality
      .map((item) => (item.created_at ? new Date(item.created_at) : null))
      .filter((date): date is Date => date !== null && !isNaN(date.getTime()));

    const latestQualityDate = qualityTimestamps.length > 0
      ? new Date(Math.max(...qualityTimestamps.map((d) => d.getTime())))
      : null;

    const qualityEntries = latestQualityDate
      ? allQuality.filter((item) => {
        if (!item.created_at) return false;
        const itemDate = new Date(item.created_at);
        return Math.abs(latestQualityDate.getTime() - itemDate.getTime()) < 60000;
      })
      : [];

    // 2. Process RISK entries
    const allRisk = (analysisData as any[]).filter((item) => {
      const cat = (item.analysis_category || '').toLowerCase();
      return cat.includes('risk');
    });

    const riskTimestamps = allRisk
      .map((item) => (item.created_at ? new Date(item.created_at) : null))
      .filter((date): date is Date => date !== null && !isNaN(date.getTime()));

    const latestRiskDate = riskTimestamps.length > 0
      ? new Date(Math.max(...riskTimestamps.map((d) => d.getTime())))
      : null;

    const riskEntries = latestRiskDate
      ? allRisk.filter((item) => {
        if (!item.created_at) return false;
        const itemDate = new Date(item.created_at);
        return Math.abs(latestRiskDate.getTime() - itemDate.getTime()) < 60000;
      })
      : [];

    // 3. Overall last updated for the display
    const lastUpdated = latestQualityDate && latestRiskDate
      ? new Date(Math.max(latestQualityDate.getTime(), latestRiskDate.getTime()))
      : (latestQualityDate || latestRiskDate);

    return {
      qualityEntries,
      riskEntries,
      lastUpdated,
    };
  }, [analysisData]);

  const portfolioHasNoAnalysisYet =
    viewMode === 'portfolio' &&
    !isPortfolioLoading &&
    !portfolioError &&
    (!Array.isArray(portfolioAiAnalysis) ||
      portfolioAiAnalysis.length === 0 ||
      (qualityEntries.length === 0 && riskEntries.length === 0));

  const updatedText = lastUpdated ? formatTimeAgo(lastUpdated) : 'Just now';
  const headerStatusText =
    viewMode === 'portfolio' && portfolioHasNoAnalysisYet
      ? 'Data available soon'
      : `Updated ${updatedText}`;

  if (isLoading) {
    return (
      <CardLayout ref={ref} variant="grey" sx={styles.cardLayout}>
        <SectionHeader
          title={title}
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
      <CardLayout ref={ref} variant="grey" sx={styles.cardLayout}>
        <SectionHeader
          title={title}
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
              Failed to load analysis
            </Typography>
          </Grid>
        </Grid>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} variant="grey" sx={styles.cardLayout}>
      <SectionHeader
        title={title}
        innerHeader
        rightComponent={
          <Typography variant="body2" color="greenText" sx={styles.updatedText}>
            <Icon path={mdiCircleMedium} size={1} color={styles.iconColor} />
            {headerStatusText}
          </Typography>
        }
      />
      <Grid container spacing={2} sx={styles.gridContainer}>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard
            title="Qualities"
            analysisData={qualityEntries}
            categoryType="QUALITY"
            emptyMessage={
              viewMode === 'portfolio' && qualityEntries.length === 0
                ? PORTFOLIO_ANALYSIS_EMPTY_MESSAGE
                : MARKET_QUALITY_EMPTY
            }
          />
        </Grid>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard
            title="Risks"
            analysisData={riskEntries}
            categoryType="RISK"
            emptyMessage={
              viewMode === 'portfolio' && riskEntries.length === 0
                ? PORTFOLIO_ANALYSIS_EMPTY_MESSAGE
                : MARKET_RISK_EMPTY
            }
          />
        </Grid>
      </Grid>
    </CardLayout>
  );
};

export default PortfolioAnalysis;
