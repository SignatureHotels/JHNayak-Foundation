import { Box, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import ResearchSummary from '../research-summary/ResearchSummary';
import Copilot from '../copilot/Copilot';

const useSectionContainerStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      display: 'flex',
      gap: theme.spacing(2),
      width: '100%',
      flex: 1,
    },
    leftContainer: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      borderRadius: theme.spacing(2), // 2px
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      flex: 1,
      backgroundColor: themeColors.white,
      borderRadius: theme.spacing(2), // 2px
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
  };
};

const SectionContainer = () => {
  const styles = useSectionContainerStyles();
  return (
    <Box sx={styles.root}>
      <Box sx={styles.leftContainer}>
        <ResearchSummary />
      </Box>
      <Box sx={styles.rightContainer}>
        <Copilot />
      </Box>
    </Box>
  );
};

export default SectionContainer;
