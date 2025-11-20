import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeaderComponent from './components/SectionHeaderComponent';
import PortfolioCardFlex from './components/PortfolioCardFlex';
import { lazy, Suspense } from 'react';
import { Grid, CircularProgress, Box } from '@mui/material';
import PortfolioDropdown from './components/portfolio-dropdown/PortfolioDropdown';

// Lazy load components
const StocksGrid = lazy(() => import('./components/stocks-grid/StocksGrid'));
const News = lazy(() => import('./components/news/News'));
const UpcomingEarnings = lazy(
  () => import('./components/upcoming-earnings/UpcomingEarnings')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const SectorAllocation = lazy(
  () => import('./components/sector-allocation/SectorAllocation')
);
const PortfolioValue = lazy(
  () => import('./components/portfolio-value/PortfolioValue')
);
const PortfolioAnalysis = lazy(
  () => import('./components/portfolio-analysis/PortfolioAnalysis')
);

// Loading fallback component
const ComponentLoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '200px',
    }}
  >
    <CircularProgress />
  </Box>
);

const PortfolioPage = () => {
  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader
        leftComponent={<PortfolioDropdown />}
        rightComponent={<SectionHeaderComponent />}
      />

      <PortfolioCardFlex />

      <Suspense fallback={<ComponentLoadingFallback />}>
        <StocksGrid />
      </Suspense>

      <Grid container spacing={2} paddingTop={3}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} height={500}>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <News />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} height={500}>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <UpcomingEarnings />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} height={500}>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <Alerts />
          </Suspense>
        </Grid>
      </Grid>

      <Grid container spacing={2} paddingTop={3}>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} height={600}>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <SectorAllocation />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} height={600}>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <PortfolioValue />
          </Suspense>
        </Grid>
      </Grid>

      <Suspense fallback={<ComponentLoadingFallback />}>
        <PortfolioAnalysis />
      </Suspense>
    </CommonContainer>
  );
};

export default PortfolioPage;
