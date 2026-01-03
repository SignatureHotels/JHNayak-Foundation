import { Box, Typography } from '@mui/material';
import { SummarySection as SummarySectionType } from '../../utils/types';
import { SummarySection } from './';
import { useSummaryContentStyles } from './Summary.styles';

interface SummaryContentProps {
  summary: SummarySectionType[];
  activeTab?: string; // Optional now, or removed
}

const SummaryContent = ({ summary }: SummaryContentProps) => {
  const styles = useSummaryContentStyles();

  return (
    <Box sx={styles.contentSection}>
      {summary && (
        <Box sx={styles.summaryContent}>
          {summary.map((section, index) => (
            <SummarySection key={index} section={section} />
          ))}
        </Box>
      )}
      {(!summary || summary.length === 0) && (
        <Box sx={styles.emptyContent}>
          <Typography sx={styles.emptyText}>No content available</Typography>
        </Box>
      )}
    </Box>
  );
};

export default SummaryContent;
