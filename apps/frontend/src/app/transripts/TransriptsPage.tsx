import { useState } from 'react';
import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import SectionHeader from './components/transcripts-header/Header';
import MicroPort from './components/microport/MicroPort';
import Summary from './components/summary/Summary';
import { QuarterlyReport } from './utils/types';
import { quarterlyReportsData } from './mock-data/quarterly-reports';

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
            <MicroPort
              selectedReport={selectedReport}
              onReportSelect={handleReportSelect}
            />
            <Summary selectedReport={selectedReport} />
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TransriptsPage;
