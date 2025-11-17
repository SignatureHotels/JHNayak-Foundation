import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { useChartRoomListeningStyles } from './ChartRoomListeningPage.styles';
import { SectionHeader } from './components/section-header';
import { ChartRoomFilters } from './components/chartroom-filters';
import { FilterSection } from './components/filter-section';
import { SentimentScore } from './components/sentiment-score';
import { ActiveChartBox } from './components/active-chartbox';
import { Alerts } from './components/alerts';
import { WordCloud } from './components/word-cloud';
import { AIChartBot } from './components/ai-chartbot';

const ChartRoomListeningPage = () => {
  const styles = useChartRoomListeningStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <ChartRoomFilters />
            <Box sx={styles.rightContent}>
              <FilterSection />
              <Box sx={styles.bottomRightContent}>
                <Box sx={styles.topRow}>
                  <Box sx={styles.leftColumn}>
                    <SentimentScore />
                    <WordCloud />
                  </Box>
                  <Box sx={styles.rightColumn}>
                    <ActiveChartBox />
                    <Alerts />
                  </Box>
                </Box>
                <AIChartBot />
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ChartRoomListeningPage;
