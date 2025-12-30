import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ReportCategory } from '../../utils/types';
import { useReportCategoryCardStyles } from './ReportsCards.styles';

interface ReportCategoryCardProps {
  category: ReportCategory;
  onToggle: () => void;
  isActive?: boolean;
}

const ReportCategoryCard = ({
  category,
  onToggle,
  isActive,
}: ReportCategoryCardProps) => {
  const styles = useReportCategoryCardStyles();

  return (
    <CardLayout variant="black" sx={{ ...styles.container, ...(isActive && styles.activeContainer) }}>
      <Box sx={styles.cardContent} onClick={onToggle}>
        <Box sx={styles.reportItemHeader}>
          <Box sx={styles.getReportIcon(category.iconColor)}>
            <Typography variant="caption" sx={styles.reportIconText}>
              {category.iconInitials}
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ ...styles.reportLabel, ...(isActive && styles.activeReportLabel) }}>{category.label}</Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ReportCategoryCard;
