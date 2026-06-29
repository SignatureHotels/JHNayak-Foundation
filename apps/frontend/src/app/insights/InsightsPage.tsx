import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { InsightsHeader } from './components/insights-header';
import { useInsightsPageStyles } from './InsightsPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { Timeframe } from './utils/historical-price-transform';
import { useState } from 'react';
import { useInView } from 'react-intersection-observer';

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
  const { stockId, ticker, providerTicker, stockData } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;

  const [globalTimeframe, setGlobalTimeframe] = useState<Timeframe>('2m');

  const { ref: casualityRef, inView: casualityInView } = useInView({
    triggerOnce: true,
    rootMargin: '400px 0px',
  });

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <InsightsHeader stockId={stockId} />
          <Box sx={styles.mainContent}>
            <Box sx={styles.stockInsightsWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <StockInsights
                  key={effectiveTicker || String(stockId)}
                  stockId={stockId}
                  ticker={effectiveTicker}
                  stockData={
                    stockData
                      ? {
                        ...stockData,
                        sentiment_score:
                          stockData.sentiment_score ?? undefined,
                        sentiment_label:
                          stockData.sentiment_label ?? undefined,
                        volume_30d: stockData.volume_30d ?? undefined,
                      }
                      : stockData
                  }
                  globalTimeframe={globalTimeframe}
                  onTimeframeChange={setGlobalTimeframe}
                />
              </Suspense>
            </Box>
            <Box sx={styles.rightSidebar}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Alerts stockId={stockId} globalTimeframe={globalTimeframe} />
              </Suspense>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <Events stockId={stockId} globalTimeframe={globalTimeframe} />
              </Suspense>
            </Box>
          </Box>
          <div ref={casualityRef} style={{ minHeight: '400px', width: '100%' }}>
            {casualityInView && (
              <Suspense fallback={<LoadingFallbackComponents />}>
                <CasualityAnalysis
                  key={`casuality-${effectiveTicker || stockId}`}
                  stockId={stockId}
                  ticker={effectiveTicker}
                  stockData={stockData}
                  globalTimeframe={globalTimeframe}
                />
              </Suspense>
            )}
          </div>
          {/* <Suspense fallback={<LoadingFallbackComponents />}>
            <AISummary stockId={stockId} />
          </Suspense> */}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
