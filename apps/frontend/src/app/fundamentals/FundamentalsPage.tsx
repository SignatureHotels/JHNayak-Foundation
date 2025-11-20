import { lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import FundamentalHeader from './components/fundamental-header/FundamentalHeader';

// Lazy load components
const FundamentalCards = lazy(() => import('./components/fundamental-cards/FundamentalCards'));
const FundamentalCharts = lazy(() => import('./components/fundamental-charts/FundamentalCharts'));
const EarningsOutlook = lazy(() => import('./components/earnings-outlook/EarningsOutlook'));
const CompanyInsider = lazy(() => import('./components/company-insider-trading/CompanyInsider'));
const CompanyProfile = lazy(() => import('./components/company-profile/CompanyProfile'));
const CompetitiveAnalysis = lazy(() => import('./components/competitive-analysis/CompetitiveAnalysis'));
const RiskAnalysis = lazy(() => import('./components/risk-analysis/RiskAnalysis'));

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
              <Suspense fallback={<ComponentLoadingFallback />}>
                <FundamentalCards />
              </Suspense>
            </Box>
            <Box sx={styles.chartsWrapper}>
              <Suspense fallback={<ComponentLoadingFallback />}>
                <FundamentalCharts />
              </Suspense>
            </Box>
            <Box sx={styles.bottomSection}>
              <Box sx={styles.earningsOutlookWrapper}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <EarningsOutlook />
                </Suspense>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <CompanyInsider />
                </Suspense>
              </Box>
              <Box sx={styles.rightSection}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <CompanyProfile />
                </Suspense>
              </Box>
            </Box>
            <Box sx={styles.analysisSection}>
              <Box sx={styles.analysisLeft}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <CompetitiveAnalysis />
                </Suspense>
              </Box>
              <Box sx={styles.analysisRight}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <RiskAnalysis />
                </Suspense>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default FundamentalsPage;
