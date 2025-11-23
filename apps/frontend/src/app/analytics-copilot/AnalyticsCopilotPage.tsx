import { lazy, Suspense } from 'react';
import { Box, useTheme, alpha } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import Header from './components/AnalyticsHeader';

// Lazy load main components
const ResearchSummary = lazy(
  () =>
    import('../research-copilot/components/research-summary/ResearchSummary')
);
const Copilot = lazy(
  () => import('../research-copilot/components/copilot/Copilot')
);

const useAnalyticsCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const gap = theme.spacing(2);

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
      alignItems: 'stretch',
    },
    leftContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    componentWrapper: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
    },
  };
};

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  return (
    <CommonContainer paddingBottom={5}>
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
    </CommonContainer>
  );
};

export default AnalyticsCopilotPage;
