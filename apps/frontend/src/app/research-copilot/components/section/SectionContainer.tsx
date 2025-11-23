import { Box } from '@mui/material';
import ResearchSummary from '../research-summary/ResearchSummary';
import Copilot from '../copilot/Copilot';
import { useSectionContainerStyles } from './SectionContainer.styles';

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
