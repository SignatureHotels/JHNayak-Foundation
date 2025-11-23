import { Box, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import ResearchSummary from '../research-summary/ResearchSummary';
import Copilot from '../copilot/Copilot';

const useSectionContainerStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    leftContainer: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      minHeight: '100%',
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
