import { lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/section-header/SectionHeader';

// Lazy load components
const StockInsights = lazy(() => import('./components/stock-insights/StockInsights'));
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const Events = lazy(() => import('./components/events/Events'));
const CasualityAnalysis = lazy(() => import('./components/casuality-analysis/CasualityAnalysis'));
const AISummary = lazy(() => import('./components/ai-summary/AISummary'));

// Loading fallback component
const ComponentLoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '300px',
    }}
  >
    <CircularProgress />
  </Box>
);

const useInsightsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1),
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    rightSidebar: {
      ...commonStyles.flexColumnGap(0.5),
      width: '320px',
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
            <Suspense fallback={<ComponentLoadingFallback />}>
              <StockInsights />
            </Suspense>
            <Box sx={styles.rightSidebar}>
              <Suspense fallback={<ComponentLoadingFallback />}>
                <Alerts />
              </Suspense>
              <Suspense fallback={<ComponentLoadingFallback />}>
                <Events />
              </Suspense>
            </Box>
          </Box>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <CasualityAnalysis />
          </Suspense>
          <Suspense fallback={<ComponentLoadingFallback />}>
            <AISummary />
          </Suspense>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
