import { Box, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReportGroup } from '../../utils/types';
import { useMicroPortCardStyles } from './MicroPort.styles';

interface MicroPortCardProps {
  group: QuarterlyReportGroup;
  isSelected: boolean;
  onGroupSelect: (group: QuarterlyReportGroup) => void;
  quarterColor: string;
}

const MicroPortCard = ({
  group,
  isSelected,
  onGroupSelect,
  quarterColor,
}: MicroPortCardProps) => {
  const styles = useMicroPortCardStyles();

  const handleClick = () => {
    onGroupSelect(group);
  };

  // Construct a display title. Since we grouped by quarter/year, we can show that.
  // Or use the title from the first report if available, but generic is safer.
  const title = `Q${group.quarter.replace('Q', '')} ${group.year} Earnings`;

  return (
    <CardLayout
      variant="black"
      onClick={handleClick}
      sx={styles.getReportCard(isSelected)}
    >
      <Box sx={styles.reportContent}>
        <Box sx={styles.getQuarterIcon(quarterColor)}>
          <Typography sx={styles.quarterText}>{group.quarter}</Typography>
        </Box>
        <Box sx={styles.reportText}>
          <Typography sx={styles.getReportTitle(isSelected)}>
            {title}
          </Typography>
          <Typography sx={styles.reportDate}>{group.date}</Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default MicroPortCard;
