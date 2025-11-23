import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import ValuationHeader from './components/valuation-header/ValuationHeader';
import { useValuationPageStyles } from './ValuationPage.styles';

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
