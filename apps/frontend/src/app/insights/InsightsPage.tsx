import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useInsightsPageStyles } from './InsightsPage.styles';
import SectionHeader from './components/section-header/SectionHeader';

// Lazy load components
const StockInsights = lazy(
  () => import('./components/stock-insights/StockInsights')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const Events = lazy(() => import('./components/events/Events'));
const CasualityAnalysis = lazy(
  () => import('./components/casuality-analysis/CasualityAnalysis')
);
const AISummary = lazy(() => import('./components/ai-summary/AISummary'));

const InsightsPage = () => {
  const styles = useInsightsPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <StockInsights />
            </Suspense>
            <Box sx={styles.rightSidebar}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Alerts />
              </Suspense>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Events />
              </Suspense>
            </Box>
          </Box>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <CasualityAnalysis />
          </Suspense>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <AISummary />
          </Suspense>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
