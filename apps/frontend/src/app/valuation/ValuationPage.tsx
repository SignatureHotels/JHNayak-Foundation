import { lazy, Suspense } from 'react';
import { Box, useTheme, CircularProgress } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import ValuationHeader from './components/valuation-header/ValuationHeader';

// Lazy load components
const MicroportSection = lazy(() => import('./components/microport-section/MicroportSection'));
const Assumptions = lazy(() => import('./components/assumptions/Assumptions'));
const ProjectionChart = lazy(() => import('./components/projection-chart/ProjectionChart'));
const ProjectionCard = lazy(() => import('./components/projection-card/ProjectionCard'));
const ProjectionTable = lazy(() => import('./components/projection-table/ProjectionTable'));

// Loading fallback component
const ComponentLoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '300px',
    }}
  >
    <CircularProgress />
  </Box>
);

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
            <Suspense fallback={<ComponentLoadingFallback />}>
              <MicroportSection />
            </Suspense>
            <Box sx={styles.contentRow}>
              <Box sx={styles.leftColumn}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <Assumptions />
                </Suspense>
              </Box>
              <Box sx={styles.rightColumn}>
                <Suspense fallback={<ComponentLoadingFallback />}>
                  <ProjectionChart />
                </Suspense>
              </Box>
            </Box>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <ProjectionCard />
            </Suspense>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <ProjectionTable />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ValuationPage;
