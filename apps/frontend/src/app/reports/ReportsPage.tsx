import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import ReportHeader from './components/reports-header/ReportHeader';
import ReportsCards from './components/reports-cards/ReportsCards';
import ReportSummary from './components/report-summary/ReportSummary';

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
              <ReportsCards />
            </Box>
            <Box sx={styles.rightColumn}>
              <ReportSummary />
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ReportsPage;
