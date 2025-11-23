import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import Header from './components/AnalyticsHeader';
import { useAnalyticsCopilotPageStyles } from './AnalyticsCopilotPage.styles';

// Lazy load main components
const ResearchSummary = lazy(
  () =>
    import('../research-copilot/components/research-summary/ResearchSummary')
);
const Copilot = lazy(
  () => import('../research-copilot/components/copilot/Copilot')
);

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Header />
          <Box sx={styles.container}>
            <Box sx={styles.content}>
              <Box sx={styles.leftContainer}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <ResearchSummary />
                  </Suspense>
                </Box>
              </Box>
              <Box sx={styles.rightContainer}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Copilot />
                  </Suspense>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default AnalyticsCopilotPage;
