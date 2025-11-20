import { useState, lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import SectionHeader from './components/transcripts-header/Header';
import { QuarterlyReport } from './utils/types';
import { quarterlyReportsData } from './mock-data/quarterly-reports';

// Lazy load components
const MicroPort = lazy(() => import('./components/microport/MicroPort'));
const Summary = lazy(() => import('./components/summary/Summary'));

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

const useTransriptsPageStyles = () => {
  const theme = useTheme();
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
      ...commonStyles.flexColumnGap(0.5),
      flex: 1,
      minHeight: 0,
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      ...commonStyles.flexAlignStart,
      flex: 1,
      minHeight: 0,
    },
  };
};

const TransriptsPage = () => {
  const styles = useTransriptsPageStyles();
  const [selectedReport, setSelectedReport] = useState<QuarterlyReport | null>(
    quarterlyReportsData.find((r) => r.isSelected) ||
      quarterlyReportsData[0] ||
      null
  );

  const handleReportSelect = (report: QuarterlyReport) => {
    setSelectedReport(report);
  };

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <SectionHeader />
          <Box sx={styles.mainContent}>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <MicroPort
                selectedReport={selectedReport}
                onReportSelect={handleReportSelect}
              />
            </Suspense>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <Summary selectedReport={selectedReport} />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TransriptsPage;
