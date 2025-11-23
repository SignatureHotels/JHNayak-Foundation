import { useState, lazy, Suspense } from 'react';
import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import SectionHeader from './components/transcripts-header/TranscriptHeader';
import { QuarterlyReport } from './utils/types';
import { quarterlyReportsData } from './mock-data/quarterly-reports';

// Lazy load components
const MicroPort = lazy(() => import('./components/microport/MicroPort'));
const Summary = lazy(() => import('./components/summary/Summary'));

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
      maxWidth: theme.spacing(175), // 1400px / 8 = 175
      marginLeft: 'auto',
      marginRight: 'auto',
      width: '100%',
    },
    mainContent: {
      ...commonStyles.flexRowGap(3),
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
