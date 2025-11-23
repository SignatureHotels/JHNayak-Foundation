import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_ICONS } from '../../utils/constants';
import { ReportCategory } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import { useReportCategoryCardStyles } from './ReportCategoryCard.styles';

interface ReportCategoryCardProps {
  category: ReportCategory;
  isExpanded: boolean;
  onToggle: () => void;
}

const ReportCategoryCard = ({
  category,
  isExpanded,
  onToggle,
}: ReportCategoryCardProps) => {
  const styles = useReportCategoryCardStyles();

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.cardContent} onClick={onToggle}>
        <Box sx={styles.reportItemHeader}>
          <Box sx={styles.getReportIcon(category.iconColor)}>
            <Typography sx={styles.reportIconText}>
              {category.iconInitials}
            </Typography>
          </Box>
          <Typography sx={styles.reportLabel}>{category.label}</Typography>
          <Box sx={styles.getExpandIcon(isExpanded)}>
            <Icon
              path={COMPONENT_ICONS.ARROW_UP}
              size={0.8}
              color={themeColors.white}
            />
          </Box>
        </Box>
        {isExpanded && category.subItems && (
          <Box sx={styles.subItemsContainer}>
            {category.subItems.map((subItem) => (
              <Box key={subItem.id} sx={styles.subItem}>
                <Box sx={styles.subItemArrow}>
                  <Icon
                    path={COMPONENT_ICONS.ARROW_RIGHT}
                    size={0.7}
                    color={themeColors.white}
                  />
                </Box>
                <Typography sx={styles.subItemLabel}>
                  {subItem.label}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </CardLayout>
  );
};

export default ReportCategoryCard;
