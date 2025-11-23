import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import FundamentalHeader from './components/fundamental-header/FundamentalHeader';

// Lazy load components
const FundamentalCards = lazy(
  () => import('./components/fundamental-cards/FundamentalCards')
);
const FundamentalCharts = lazy(
  () => import('./components/fundamental-charts/FundamentalCharts')
);
const EarningsOutlook = lazy(
  () => import('./components/earnings-outlook/EarningsOutlook')
);
const CompanyInsider = lazy(
  () => import('./components/company-insider-trading/CompanyInsider')
);
const CompanyProfile = lazy(
  () => import('./components/company-profile/CompanyProfile')
);
const CompetitiveAnalysis = lazy(
  () => import('./components/competitive-analysis/CompetitiveAnalysis')
);
const RiskAnalysis = lazy(
  () => import('./components/risk-analysis/RiskAnalysis')
);

const useFundamentalsPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingTop(1),
      ...commonStyles.paddingBottom(1),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
    },
    pageContentWrapper: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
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
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(2),
    },
    earningsOutlookWrapper: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(2),
    },
    rightSection: {
      flex: 1,
      minWidth: 0,
    },
    analysisSection: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(2),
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
              <Suspense fallback={<LoadingFallbackComponents />}>
                <FundamentalCards />
              </Suspense>
            </Box>
            <Box sx={styles.chartsWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <FundamentalCharts />
              </Suspense>
            </Box>
            <Box sx={styles.bottomSection}>
              <Box sx={styles.earningsOutlookWrapper}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <EarningsOutlook />
                </Suspense>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <CompanyInsider />
                </Suspense>
              </Box>
              <Box sx={styles.rightSection}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <CompanyProfile />
                </Suspense>
              </Box>
            </Box>
            <Box sx={styles.analysisSection}>
              <Box sx={styles.analysisLeft}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <CompetitiveAnalysis />
                </Suspense>
              </Box>
              <Box sx={styles.analysisRight}>
                <Suspense fallback={<LoadingFallbackComponents />}>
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
