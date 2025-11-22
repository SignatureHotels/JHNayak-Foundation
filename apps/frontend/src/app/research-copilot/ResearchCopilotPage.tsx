import { lazy, Suspense } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import { useResearchCopilotPageStyles } from './ResearchCopilotPage.styles';

// Lazy load main components
const ResearchSummary = lazy(
  () => import('./components/research-summary/ResearchSummary')
);
const Copilot = lazy(() => import('./components/copilot/Copilot'));

const ResearchCopilotPage = () => {
  const styles = useResearchCopilotPageStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Box sx={styles.leftContainer}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ResearchSummary />
            </Suspense>
          </Box>
          <Box sx={styles.rightContainer}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Copilot />
            </Suspense>
          </Box>
        </Box>
      </Box>
    </CommonContainer>
  );
};

export default ResearchCopilotPage;
