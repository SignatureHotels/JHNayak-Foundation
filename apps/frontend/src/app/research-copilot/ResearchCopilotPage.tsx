import { lazy, Suspense } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box, alpha } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

// Lazy load main components
const ResearchSummary = lazy(
  () => import('./components/research-summary/ResearchSummary')
);
const Copilot = lazy(() => import('./components/copilot/Copilot'));

const useResearchCopilotPageStyles = () => {
  const commonStyles = useCommonStyles();
  
  return {
    container: {
      ...commonStyles.mt(2),
      ...commonStyles.flexColumnGap(0),
      flex: 1,
    },
    content: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    leftContainer: {
      width: 'calc((100% - 16px) / 2)',
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      width: 'calc((100% - 16px) / 2)',
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
  };
};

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
