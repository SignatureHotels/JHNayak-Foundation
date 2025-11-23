import { useState, lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { TranscriptHeader } from './components/transcripts-header';
import { QuarterlyReport } from './utils/types';
import { quarterlyReportsData } from './mock-data/quarterly-reports';
import { useTransriptsPageStyles } from './TransriptsPage.styles';

// Lazy load components
const MicroPort = lazy(() => import('./components/microport/MicroPort'));
const Summary = lazy(() => import('./components/summary/Summary'));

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
          <TranscriptHeader />
          <Box sx={styles.mainContent}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <MicroPort
                selectedReport={selectedReport}
                onReportSelect={handleReportSelect}
              />
            </Suspense>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Summary selectedReport={selectedReport} />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TransriptsPage;
