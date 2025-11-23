import { Box, Typography, useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { SummarySection as SummarySectionType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import PointItem from './PointItem';

interface SummarySectionProps {
  section: SummarySectionType;
}

const useSummarySectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    section: {
      ...commonStyles.flexColumnGap(2),
    },
    sectionHeading: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h6.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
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

