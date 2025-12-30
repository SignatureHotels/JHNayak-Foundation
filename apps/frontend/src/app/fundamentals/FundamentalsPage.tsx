import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import FundamentalHeader from './components/fundamental-header/FundamentalHeader';
import { useFundamentalsPageStyles } from './FundamentalsPage.styles';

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
                {/* <Suspense fallback={<LoadingFallbackComponents />}>
                  <CompanyInsider />
                </Suspense> */}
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
