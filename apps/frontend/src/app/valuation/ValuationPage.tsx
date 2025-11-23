import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import ValuationHeader from './components/valuation-header/ValuationHeader';

// Lazy load components
const MicroportSection = lazy(
  () => import('./components/microport-section/MicroportSection')
);
const Assumptions = lazy(() => import('./components/assumptions/Assumptions'));
const ProjectionChart = lazy(
  () => import('./components/projection-chart/ProjectionChart')
);
const ProjectionCard = lazy(
  () => import('./components/projection-card/ProjectionCard')
);
const ProjectionTable = lazy(
  () => import('./components/projection-table/ProjectionTable')
);

const useValuationPageStyles = () => {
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
    valuationContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
    },
    contentRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      width: '100%',
      alignItems: 'stretch',
    },
    leftColumn: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    rightColumn: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    projectionCardWrapper: {
      width: '100%',
      ...commonStyles.mt(3),
      ...commonStyles.mb(3),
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
            <Suspense fallback={<LoadingFallbackComponents />}>
              <MicroportSection />
            </Suspense>
            <Box sx={styles.contentRow}>
              <Box sx={styles.leftColumn}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <Assumptions />
                </Suspense>
              </Box>
              <Box sx={styles.rightColumn}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <ProjectionChart />
                </Suspense>
              </Box>
            </Box>
            <Box sx={styles.projectionCardWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <ProjectionCard />
              </Suspense>
            </Box>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ProjectionTable />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ValuationPage;
