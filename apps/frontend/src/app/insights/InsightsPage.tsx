import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { InsightsHeader } from './components/insights-header';
import { useInsightsPageStyles } from './InsightsPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';

// Lazy load components
const StockInsights = lazy(
  () => import('./components/stock-insights/StockInsights')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const Events = lazy(() => import('./components/events/Events'));
const CasualityAnalysis = lazy(
  () => import('./components/casuality-analysis/CasualityAnalysis')
);
// const AISummary = lazy(() => import('./components/ai-summary/AISummary'));

const InsightsPage = () => {
  const styles = useInsightsPageStyles();
  // Get stockId from ticker in URL (or default to first stock)
  const { stockId, ticker, stockData } = useStockFromTicker();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <InsightsHeader stockId={stockId} />
          <Box sx={styles.mainContent}>
            <Box sx={styles.stockInsightsWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <StockInsights
                  stockId={stockId}
                  ticker={ticker}
                  stockData={stockData}
                />
              </Suspense>
            </Box>
            <Box sx={styles.rightSidebar}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Alerts stockId={stockId} />
              </Suspense>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Events stockId={stockId} />
              </Suspense>
            </Box>
          </Box>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <CasualityAnalysis stockId={stockId} />
          </Suspense>
          {/* <Suspense fallback={<LoadingFallbackComponents />}>
            <AISummary stockId={stockId} />
          </Suspense> */}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
