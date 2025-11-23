import { Box, Typography } from '@mui/material';
import { SummarySection as SummarySectionType } from '../../utils/types';
import PointItem from './PointItem';
import { useSummarySectionStyles } from './SummarySection.styles';

interface SummarySectionProps {
  section: SummarySectionType;
}

const SummarySection = ({ section }: SummarySectionProps) => {
  const styles = useSummarySectionStyles();

  return (
    <Box sx={styles.section}>
      <Typography sx={styles.sectionHeading}>{section.heading}</Typography>
      <Box sx={styles.pointsList}>
        {section.points.map((point, pointIndex) => (
          <PointItem key={pointIndex} point={point} />
        ))}
      </Box>
    </Box>
  );
};

export default SummarySection;

