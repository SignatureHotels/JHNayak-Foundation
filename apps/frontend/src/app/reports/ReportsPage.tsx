import { lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import ReportHeader from './components/reports-header/ReportHeader';

// Lazy load components
const ReportsCards = lazy(() => import('./components/reports-cards/ReportsCards'));
const ReportSummary = lazy(() => import('./components/report-summary/ReportSummary'));

// Loading fallback component
const ComponentLoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px',
    }}
  >
    <CircularProgress />
  </Box>
);

const useReportsPageStyles = () => {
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
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    reportsContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
    },
    leftColumn: {
      flexShrink: 0,
      minWidth: 0,
    },
    rightColumn: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
  };
};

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
              <Suspense fallback={<ComponentLoadingFallback />}>
                <ReportsCards />
              </Suspense>
            </Box>
            <Box sx={styles.rightColumn}>
              <Suspense fallback={<ComponentLoadingFallback />}>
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
