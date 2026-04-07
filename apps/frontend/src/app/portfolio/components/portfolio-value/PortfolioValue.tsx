import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader, LoadingFallbackComponents } from '../../../../components';
import { PortfolioValueChart } from './';
import { Box, Typography } from '@mui/material';
import { usePortfolioValueStyles } from './PortfolioValue.styles';
import { useState } from 'react';
import { usePortfolioBenchmarkDrawdownValueTrend } from '../../../../api-hooks/portfolio/usePortfolioBenchmarkDrawdownValueTrend';
import { useUserBenchmarkDrawdownValueTrend } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface PortfolioValueProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const PortfolioValue = ({
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
}: PortfolioValueProps) => {
  const styles = usePortfolioValueStyles();
  const [showBenchmark] = useState(false);
  const [showDrawdown] = useState(false);

  const portfolioTrendQuery = usePortfolioBenchmarkDrawdownValueTrend(
    portfolioId,
    90,
    true,
    { enabled: viewMode === 'portfolio' }
  );
  const userTrendQuery = useUserBenchmarkDrawdownValueTrend(
    activeCountry,
    90,
    true,
    { enabled: viewMode === 'market' }
  );

  const {
    data: apiData,
    isLoading,
    error,
    ref,
  } = viewMode === 'portfolio' ? portfolioTrendQuery : userTrendQuery;

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
        <SectionHeader title="Portfolio Value (90D)" innerHeader />
        <LoadingFallbackComponents minHeight={300} />
      </CardLayout>
    );
  }

  if (error || (!isLoading && (!apiData || apiData.length === 0))) {
    return (
      <CardLayout ref={ref} height="100%">
        <SectionHeader title="Portfolio Value (90D)" innerHeader />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 300,
          }}
        >
          <Typography variant="body2" color="textSecondary">
            No portfolio value data present
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} height="100%">
      <Box sx={styles.headerContainer}>
        <SectionHeader title="Portfolio Value (90D)" innerHeader />
      </Box>
      <PortfolioValueChart
        apiData={apiData}
        showBenchmark={showBenchmark}
        showDrawdown={showDrawdown}
        viewMode={viewMode}
        portfolioId={portfolioId}
        activeCountry={activeCountry}
      />
    </CardLayout>
  );
};

export default PortfolioValue;
