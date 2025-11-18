import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/section-header/SectionHeader';
import ChartRoomFilters from './components/chartroom-filters/ChartRoomFilters';
import FilterSection from './components/filter-section/FilterSection';
import SentimentScore from './components/sentiment-score/SentimentScore';
import ActiveChartBox from './components/active-chartbox/ActiveChartBox';
import Alerts from './components/alerts/Alerts';
import WordCloud from './components/word-cloud/WordCloud';
import AIChartBot from './components/ai-chartbot/AIChartBot';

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
