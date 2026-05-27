import { Box, Typography } from '@mui/material';
import { SummarySection as SummarySectionType } from '../../utils/types';
import { PointItem } from './';
import { useSummarySectionStyles } from './Summary.styles';

interface SummarySectionProps {
  section: SummarySectionType;
}

const SummarySection = ({ section }: SummarySectionProps) => {
  const styles = useSummarySectionStyles();

  return (
    <Box sx={styles.section}>
      <Typography sx={styles.sectionHeading}>{section.heading}</Typography>
      {section.details && section.details.length > 0 && (
        <Box sx={styles.detailsGrid}>
          {section.details.map((detail, detailIndex) => (
            <Box key={`${detail.label}-${detailIndex}`} sx={styles.detailItem}>
              <Typography sx={styles.detailLabel}>{detail.label}</Typography>
              <Typography sx={styles.detailValue}>{detail.value}</Typography>
            </Box>
          ))}
        </Box>
      )}
      <Box sx={styles.pointsList}>
        {section.points.map((point, pointIndex) => (
          <PointItem key={pointIndex} point={point} />
        ))}
      </Box>
    </Box>
  );
};

export default SummarySection;
