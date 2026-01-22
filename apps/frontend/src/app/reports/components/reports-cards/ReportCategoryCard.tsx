import { Box, Typography, Collapse } from '@mui/material';
import { Icon } from '@mdi/react';
import { mdiChevronDown, mdiCircleSmall } from '@mdi/js';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ReportCategory } from '../../utils/types';
import { useReportCategoryCardStyles } from './ReportsCards.styles';

interface ReportCategoryCardProps {
  category: ReportCategory;
  onToggle: () => void;
  onSubItemClick: (reportId: string) => void;
  selectedReportId?: string;
}

const ReportCategoryCard = ({
  category,
  onToggle,
  onSubItemClick,
  selectedReportId,
}: ReportCategoryCardProps) => {
  const styles = useReportCategoryCardStyles();

  return (
    <CardLayout variant="black" sx={{ ...styles.container, ...(category.isActive && styles.activeContainer) }}>
      <Box sx={styles.cardContent} onClick={onToggle}>
        <Box sx={styles.reportItemHeader}>
          <Box sx={styles.getReportIcon(category.iconColor)}>
            <Typography variant="caption" sx={styles.reportIconText}>
              {category.iconInitials}
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ ...styles.reportLabel, ...(category.isActive && styles.activeReportLabel) }}>
            {category.label}
          </Typography>
          <Box sx={styles.getExpandIcon(!!category.isExpanded)}>
            <Icon path={mdiChevronDown} size={0.8} />
          </Box>
        </Box>
      </Box>

      <Collapse in={category.isExpanded} timeout="auto" unmountOnExit>
        <Box sx={styles.subItemsContainer}>
          {category.subItems?.map((item) => (
            <Box
              key={item.id}
              sx={{
                ...styles.subItem,
                ...(selectedReportId === item.id && styles.activeContainer),
              }}
              onClick={() => onSubItemClick(item.id)}
            >
              <Box sx={styles.subItemArrow}>
                <Icon path={mdiCircleSmall} size={0.8} />
              </Box>
              <Typography
                variant="body2"
                sx={{
                  ...styles.subItemLabel,
                  ...(selectedReportId === item.id && { fontWeight: 'bold', color: 'primary.main' }),
                }}
              >
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Collapse>
    </CardLayout>
  );
};

export default ReportCategoryCard;
