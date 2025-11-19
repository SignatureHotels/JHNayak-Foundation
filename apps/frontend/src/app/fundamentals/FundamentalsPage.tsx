import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import FundamentalHeader from './components/fundamental-header/FundamentalHeader';
import FundamentalCards from './components/fundamental-cards/FundamentalCards';
import FundamentalCharts from './components/fundamental-charts/FundamentalCharts';
import EarningsOutlook from './components/earnings-outlook/EarningsOutlook';
import CompanyInsider from './components/company-insider-trading/CompanyInsider';
import CompanyProfile from './components/company-profile/CompanyProfile';
import CompetitiveAnalysis from './components/competitive-analysis/CompetitiveAnalysis';
import RiskAnalysis from './components/risk-analysis/RiskAnalysis';

const useFundamentalsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      display: 'flex',
      flexDirection: 'column',
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingTop(1),
      ...commonStyles.paddingBottom(1),
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      flex: 1,
      minHeight: 0,
      gap: 0,
    },
    pageContentWrapper: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      gap: theme.spacing(0),
    },
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    cardsWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    chartsWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    bottomSection: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    earningsOutlookWrapper: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
    },
    rightSection: {
      flex: 1,
      minWidth: 0,
    },
    analysisSection: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    analysisLeft: {
      flex: 1,
      minWidth: 0,
    },
    analysisRight: {
      flex: 1,
      minWidth: 0,
    },
  };
};

const FundamentalsPage = () => {
  const styles = useFundamentalsPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.pageContentWrapper}>
            <Box sx={styles.headerWrapper}>
              <FundamentalHeader />
            </Box>
            <Box sx={styles.cardsWrapper}>
              <FundamentalCards />
            </Box>
            <Box sx={styles.chartsWrapper}>
              <FundamentalCharts />
            </Box>
            <Box sx={styles.bottomSection}>
              <Box sx={styles.earningsOutlookWrapper}>
                <EarningsOutlook />
                <CompanyInsider />
              </Box>
              <Box sx={styles.rightSection}>
                <CompanyProfile />
              </Box>
            </Box>
            <Box sx={styles.analysisSection}>
              <Box sx={styles.analysisLeft}>
                <CompetitiveAnalysis />
              </Box>
              <Box sx={styles.analysisRight}>
                <RiskAnalysis />
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default FundamentalsPage;
