import { Box, Typography, useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { SummarySection as SummarySectionType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import SummarySection from './SummarySection';

interface SummaryContentProps {
  summary: SummarySectionType[];
  activeTab: 'summary' | 'full-transcript';
}

const useSummaryContentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    contentSection: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    summaryContent: {
      ...commonStyles.flexColumnGap(4),
      ...commonStyles.paddingTop(1),
    },
    emptyContent: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '200px',
    },
    emptyText: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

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

