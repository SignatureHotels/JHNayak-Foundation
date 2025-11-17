import { Box, Typography } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { SummarySection as SummarySectionType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import PointItem from './PointItem';

interface SummarySectionProps {
  section: SummarySectionType;
}

const useSummarySectionStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    section: {
      ...commonStyles.flexColumnGap(2),
    },
    sectionHeading: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
      ...commonStyles.mb(0.5),
    },
    pointsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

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

