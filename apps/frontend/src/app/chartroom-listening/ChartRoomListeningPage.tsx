import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/chartroom-header/ChartRoomHeader';

// Lazy load components
const ChartRoomFilters = lazy(
  () => import('./components/chartroom-filters/ChartRoomFilters')
);
const FilterSection = lazy(
  () => import('./components/filter-section/FilterSection')
);
const SentimentScore = lazy(
  () => import('./components/sentiment-score/SentimentScore')
);
const ActiveChartBox = lazy(
  () => import('./components/active-chartbox/ActiveChartBox')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const WordCloud = lazy(() => import('./components/word-cloud/WordCloud'));
const AIChartBot = lazy(() => import('./components/ai-chartbot/AIChartBot'));

const useChartRoomListeningStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minHeight: 0,
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      flex: 1,
      minHeight: 0,
    },
    rightContent: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
    bottomRightContent: {
      ...commonStyles.flexColumnGap(3),
      ...commonStyles.flexAlignStart,
    },
    topRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    leftColumn: {
      ...commonStyles.flexColumnGap(3),
    },
    rightColumn: {
      ...commonStyles.flexColumnGap(3),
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
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ChartRoomFilters />
            </Suspense>
            <Box sx={styles.rightContent}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <FilterSection />
              </Suspense>
              <Box sx={styles.bottomRightContent}>
                <Box sx={styles.topRow}>
                  <Box sx={styles.leftColumn}>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <SentimentScore />
                    </Suspense>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <WordCloud />
                    </Suspense>
                  </Box>
                  <Box sx={styles.rightColumn}>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <ActiveChartBox />
                    </Suspense>
                    <Suspense fallback={<LoadingFallbackComponents />}>
                      <Alerts />
                    </Suspense>
                  </Box>
                </Box>
                <Suspense fallback={<LoadingFallbackComponents />}>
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
