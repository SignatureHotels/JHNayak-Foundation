import CommonContainer from '../../components/common-container/CommonContainer';
import { Box, useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import Header from './components/Header';
import ResearchSummary from '../research-copilot/components/research-summary/ResearchSummary';
import Copilot from '../research-copilot/components/copilot/Copilot';

const useAnalyticsCopilotPageStyles = () => {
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

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <Header />
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Box sx={styles.leftContainer}>
            <ResearchSummary />
          </Box>
          <Box sx={styles.rightContainer}>
            <Copilot />
          </Box>
        </Box>
      </Box>
    </CommonContainer>
  );
};

export default AnalyticsCopilotPage;
