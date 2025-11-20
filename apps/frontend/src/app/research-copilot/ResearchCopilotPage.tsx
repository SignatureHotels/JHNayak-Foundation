import { lazy, Suspense } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box, useTheme, CircularProgress } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

// Lazy load main components
const ResearchSummary = lazy(() => import('./components/research-summary/ResearchSummary'));
const Copilot = lazy(() => import('./components/copilot/Copilot'));

// Loading fallback component
const ComponentLoadingFallback = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px',
    }}
  >
    <CircularProgress />
  </Box>
);

const useResearchCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.mt(2),
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
    },
    content: {
      display: 'flex',
      gap: theme.spacing(2),
      width: '100%',
      flex: 1,
    },
    leftContainer: {
      width: 'calc((100% - 16px) / 2)',
      ...commonStyles.backgroundColor(themeColors.grey1),
      borderRadius: theme.spacing(2),
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      width: 'calc((100% - 16px) / 2)',
      backgroundColor: themeColors.black,
      borderRadius: theme.spacing(2),
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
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
            <Suspense fallback={<ComponentLoadingFallback />}>
              <ResearchSummary />
            </Suspense>
          </Box>
          <Box sx={styles.rightContainer}>
            <Suspense fallback={<ComponentLoadingFallback />}>
              <Copilot />
            </Suspense>
          </Box>
        </Box>
      </Box>
    </CommonContainer>
  );
};

export default ResearchCopilotPage;
