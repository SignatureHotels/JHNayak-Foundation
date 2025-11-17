import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/section-header/SectionHeader';
import StockInsights from './components/stock-insights/StockInsights';
import Alerts from './components/alerts/Alerts';
import Events from './components/events/Events';
import CasualityAnalysis from './components/casuality-analysis/CasualityAnalysis';
import AISummary from './components/ai-summary/AISummary';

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
            <StockInsights />
            <Box sx={styles.rightSidebar}>
              <Alerts />
              <Events />
            </Box>
          </Box>
          <CasualityAnalysis />
          <AISummary />
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default InsightsPage;
