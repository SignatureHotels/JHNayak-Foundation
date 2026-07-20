import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { InsightsHeader } from './components/insights-header';
import { useInsightsPageStyles } from './InsightsPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { Timeframe } from './utils/historical-price-transform';
import { useInView } from 'react-intersection-observer';
import { useUserPreferences } from '../../api-hooks/user-preferences';
import type { InsightsChartOverlay } from './components/insights-chart/InsightsChart';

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

const DEFAULT_INSIGHTS_TIMEFRAME: Timeframe = '2m';
const DEFAULT_INSIGHTS_CHART_OVERLAY: InsightsChartOverlay = null;
const INSIGHTS_TIMEFRAME_PREFERENCE_KEY = 'chartTimeframe';
const INSIGHTS_CHART_OVERLAY_PREFERENCE_KEY = 'chartOverlay';
const VALID_INSIGHTS_TIMEFRAMES = new Set<Timeframe>([
  'today',
  '1w',
  '1m',
  '2m',
  '6m',
  '1y',
  '5y',
  '10y',
]);
const VALID_INSIGHTS_CHART_OVERLAYS = new Set<InsightsChartOverlay>([
  'forex',
  'benchmark',
  'peer',
  null,
]);

const isValidInsightsTimeframe = (value: unknown): value is Timeframe =>
  typeof value === 'string' &&
  VALID_INSIGHTS_TIMEFRAMES.has(value as Timeframe);

const isValidInsightsChartOverlay = (
  value: unknown
): value is InsightsChartOverlay =>
  value === null ||
  (typeof value === 'string' &&
    VALID_INSIGHTS_CHART_OVERLAYS.has(value as InsightsChartOverlay));

const InsightsPage = () => {
  const styles = useInsightsPageStyles();
  const {
    preferences,
    setPreferencesBulk,
    isLoading: preferencesLoading,
  } = useUserPreferences('insights', {
    [INSIGHTS_TIMEFRAME_PREFERENCE_KEY]: DEFAULT_INSIGHTS_TIMEFRAME,
    [INSIGHTS_CHART_OVERLAY_PREFERENCE_KEY]: DEFAULT_INSIGHTS_CHART_OVERLAY,
  });
  const [preferencesApplied, setPreferencesApplied] = useState(false);
  const lastSavedChartPreferencesRef = useRef('');
  // Get stockId from ticker in URL (or default to first stock)
  const { stockId, ticker, providerTicker, stockData } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;

  const [globalTimeframe, setGlobalTimeframe] = useState<Timeframe>(
    DEFAULT_INSIGHTS_TIMEFRAME
  );
  const [activeChartOverlay, setActiveChartOverlay] =
    useState<InsightsChartOverlay>(DEFAULT_INSIGHTS_CHART_OVERLAY);

  useEffect(() => {
    if (preferencesLoading || preferencesApplied) return;

    const savedTimeframe = preferences[INSIGHTS_TIMEFRAME_PREFERENCE_KEY];
    const savedChartOverlay =
      preferences[INSIGHTS_CHART_OVERLAY_PREFERENCE_KEY];
    const nextTimeframe = isValidInsightsTimeframe(savedTimeframe)
      ? savedTimeframe
      : DEFAULT_INSIGHTS_TIMEFRAME;
    const nextChartOverlay = isValidInsightsChartOverlay(savedChartOverlay)
      ? savedChartOverlay
      : DEFAULT_INSIGHTS_CHART_OVERLAY;

    setGlobalTimeframe(nextTimeframe);
    setActiveChartOverlay(nextChartOverlay);
    lastSavedChartPreferencesRef.current = JSON.stringify({
      timeframe: nextTimeframe,
      overlay: nextChartOverlay,
    });
    setPreferencesApplied(true);
  }, [preferences, preferencesApplied, preferencesLoading]);

  useEffect(() => {
    if (!preferencesApplied) return;

    const nextPreferenceKey = JSON.stringify({
      timeframe: globalTimeframe,
      overlay: activeChartOverlay,
    });

    if (nextPreferenceKey === lastSavedChartPreferencesRef.current) return;

    lastSavedChartPreferencesRef.current = nextPreferenceKey;
    setPreferencesBulk({
      [INSIGHTS_TIMEFRAME_PREFERENCE_KEY]: globalTimeframe,
      [INSIGHTS_CHART_OVERLAY_PREFERENCE_KEY]: activeChartOverlay,
    });
  }, [
    activeChartOverlay,
    globalTimeframe,
    preferencesApplied,
    setPreferencesBulk,
  ]);

  const { ref: casualityRef, inView: casualityInView } = useInView({
    triggerOnce: true,
    rootMargin: '400px 0px',
  });

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <InsightsHeader stockId={stockId} />
          {preferencesApplied ? (
            <>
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
                      activeChartOverlay={activeChartOverlay}
                      onActiveChartOverlayChange={setActiveChartOverlay}
                    />
                  </Suspense>
                </Box>
                <Box sx={styles.rightSidebar}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Alerts
                      stockId={stockId}
                      globalTimeframe={globalTimeframe}
                    />
                  </Suspense>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Events
                      stockId={stockId}
                      globalTimeframe={globalTimeframe}
                    />
                  </Suspense>
                </Box>
              </Box>
              <div
                ref={casualityRef}
                style={{ minHeight: '400px', width: '100%' }}
              >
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
            </>
          ) : (
            <LoadingFallbackComponents />
          )}
          {/* <Suspense fallback={<LoadingFallbackComponents />}>
            <AISummary stockId={stockId} />
          </Suspense> */}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
