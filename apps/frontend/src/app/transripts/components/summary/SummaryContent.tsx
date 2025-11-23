import { Box, Typography } from '@mui/material';
import { SummarySection as SummarySectionType } from '../../utils/types';
import SummarySection from './SummarySection';
import { useSummaryContentStyles } from './SummaryContent.styles';

interface SummaryContentProps {
  summary: SummarySectionType[];
  activeTab: 'summary' | 'full-transcript';
}

const SummaryContent = ({ summary, activeTab }: SummaryContentProps) => {
  const styles = useSummaryContentStyles();

  return (
    <Box sx={styles.contentSection}>
      {activeTab === 'summary' && summary && (
        <Box sx={styles.summaryContent}>
          {summary.map((section, index) => (
            <SummarySection key={index} section={section} />
          ))}
        </Box>
      )}
      {activeTab === 'full-transcript' && (
        <Box sx={styles.emptyContent}>
          <Typography sx={styles.emptyText}>
            Full Transcript content will be displayed here
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default SummaryContent;

