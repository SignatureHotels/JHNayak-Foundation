import { lazy, Suspense } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import { useAnalyticsCopilotPageStyles } from './AnalyticsCopilotPage.styles';
import Header from './components/Header';

// Lazy load main components
const ResearchSummary = lazy(() => import('../research-copilot/components/research-summary/ResearchSummary'));
const Copilot = lazy(() => import('../research-copilot/components/copilot/Copilot'));

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <Header />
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

export default AnalyticsCopilotPage;
