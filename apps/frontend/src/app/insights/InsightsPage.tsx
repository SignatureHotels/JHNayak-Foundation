import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/insights-header/InsightsHeader';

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

const useInsightsPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
      width: '100%',
      maxWidth: '100%',
      ...commonStyles.paddingX(2),
    },
    mainContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    stockInsightsWrapper: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
    rightSidebar: {
      ...commonStyles.flexColumnGap(0.5),
      width: '100%',
      minWidth: '320px',
      maxWidth: '380px',
      flexShrink: 0,
    },
  };
};

const InsightsPage = () => {
  const styles = useInsightsPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <Box sx={styles.stockInsightsWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <StockInsights />
              </Suspense>
            </Box>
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
