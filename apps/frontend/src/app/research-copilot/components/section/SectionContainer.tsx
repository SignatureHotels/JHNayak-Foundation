import { Box } from '@mui/material';
import { ResearchSummary } from '../research-summary';
import { Copilot } from '../copilot';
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
