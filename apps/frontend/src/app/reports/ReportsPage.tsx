import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useReportsPageStyles } from './ReportsPage.styles';
import ReportHeader from './components/reports-header/ReportHeader';

// Lazy load components
const ReportsCards = lazy(
  () => import('./components/reports-cards/ReportsCards')
);
const ReportSummary = lazy(
  () => import('./components/report-summary/ReportSummary')
);

const ReportsPage = () => {
  const styles = useReportsPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.headerWrapper}>
            <ReportHeader />
          </Box>
          <Box sx={styles.reportsContainer}>
            <Box sx={styles.leftColumn}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <ReportsCards />
              </Suspense>
            </Box>
            <Box sx={styles.rightColumn}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <ReportSummary />
              </Suspense>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ReportsPage;
