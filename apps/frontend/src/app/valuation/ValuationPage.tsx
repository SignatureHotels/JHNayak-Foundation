import { Box, useTheme } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import ValuationHeader from './components/valuation-header/ValuationHeader';
import MicroportSection from './components/microport-section/MicroportSection';
import Assumptions from './components/assumptions/Assumptions';
import ProjectionChart from './components/projection-chart/ProjectionChart';
import ProjectionCard from './components/projection-card/ProjectionCard';
import ProjectionTable from './components/projection-table/ProjectionTable';

const useValuationPageStyles = () => {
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
    valuationContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0),
    },
    contentRow: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      width: '100%',
    },
    leftColumn: {
      flex: 1,
      minWidth: 0,
    },
    rightColumn: {
      flex: 1,
      minWidth: 0,
    },
  };
};

const ValuationPage = () => {
  const styles = useValuationPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.headerWrapper}>
            <ValuationHeader />
          </Box>
          <Box sx={styles.valuationContainer}>
            <MicroportSection />
            <Box sx={styles.contentRow}>
              <Box sx={styles.leftColumn}>
                <Assumptions />
              </Box>
              <Box sx={styles.rightColumn}>
                <ProjectionChart />
              </Box>
            </Box>
            <ProjectionCard />
            <ProjectionTable />
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ValuationPage;
