import { lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/section-header/SectionHeader';

// Lazy load components
const ChartRoomFilters = lazy(() => import('./components/chartroom-filters/ChartRoomFilters'));
const FilterSection = lazy(() => import('./components/filter-section/FilterSection'));
const SentimentScore = lazy(() => import('./components/sentiment-score/SentimentScore'));
const ActiveChartBox = lazy(() => import('./components/active-chartbox/ActiveChartBox'));
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const WordCloud = lazy(() => import('./components/word-cloud/WordCloud'));
const AIChartBot = lazy(() => import('./components/ai-chartbot/AIChartBot'));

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

const useChartRoomListeningStyles = () => {
  const theme = useTheme();

  return {
    pageContainer: {
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: themeColors.grey1,
      minHeight: '100vh',
      paddingTop: theme.spacing(2),
      paddingBottom: theme.spacing(2),
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      gap: theme.spacing(3),
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      flex: 1,
      minHeight: 0,
    },
    rightContent: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      gap: theme.spacing(3),
    },
    bottomRightContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
    },
    topRow: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      width: '100%',
    },
    leftColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
    },
    rightColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
    },
  };
};

const ChartRoomListeningPage = () => {
  const styles = useChartRoomListeningStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <ChartRoomFilters />
            </Suspense>
            <Box sx={styles.rightContent}>
              <Suspense fallback={<ComponentLoadingFallback />}>
                <FilterSection />
              </Suspense>
              <Box sx={styles.bottomRightContent}>
                <Box sx={styles.topRow}>
                  <Box sx={styles.leftColumn}>
                    <Suspense fallback={<ComponentLoadingFallback />}>
                      <SentimentScore />
                    </Suspense>
                    <Suspense fallback={<ComponentLoadingFallback />}>
                      <WordCloud />
                    </Suspense>
                  </Box>
                  <Box sx={styles.rightColumn}>
                    <Suspense fallback={<ComponentLoadingFallback />}>
                      <ActiveChartBox />
                    </Suspense>
                    <Suspense fallback={<ComponentLoadingFallback />}>
                      <Alerts />
                    </Suspense>
                  </Box>
                </Box>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <AIChartBot />
                </Suspense>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ChartRoomListeningPage;
