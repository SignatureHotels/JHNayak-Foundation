import { Box, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReport } from '../../utils/types';
import { useMicroPortCardStyles } from './MicroPortCard.styles';

interface MicroPortCardProps {
  report: QuarterlyReport;
  isSelected: boolean;
  onReportSelect: (report: QuarterlyReport) => void;
  quarterColor: string;
}

const MicroPortCard = ({
  report,
  isSelected,
  onReportSelect,
  quarterColor,
}: MicroPortCardProps) => {
  const styles = useMicroPortCardStyles();

  const handleClick = () => {
    onReportSelect(report);
  };

  return (
    <CardLayout
      variant="black"
      onClick={handleClick}
      sx={styles.getReportCard(isSelected)}
    >
      <Box sx={styles.reportContent}>
        <Box sx={styles.getQuarterIcon(quarterColor)}>
          <Typography sx={styles.quarterText}>{report.quarter}</Typography>
        </Box>
        <Box sx={styles.reportText}>
          <Typography sx={styles.getReportTitle(isSelected)}>
            {report.title}
          </Typography>
          <Typography sx={styles.reportDate}>{report.date}</Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default MicroPortCard;
