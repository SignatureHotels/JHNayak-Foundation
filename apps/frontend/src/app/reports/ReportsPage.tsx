import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import ReportHeader from './components/reports-header/ReportHeader';

// Lazy load components
const ReportsCards = lazy(
  () => import('./components/reports-cards/ReportsCards')
);
const ReportSummary = lazy(
  () => import('./components/report-summary/ReportSummary')
);

const useReportsPageStyles = () => {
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
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    reportsContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
    },
    leftColumn: {
      flexShrink: 0,
      minWidth: 0,
    },
    rightColumn: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(0),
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
