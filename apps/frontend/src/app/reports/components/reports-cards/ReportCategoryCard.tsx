import { Box, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_COLORS, COMPONENT_ICONS } from '../../utils/constants';
import { ReportCategory } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface ReportCategoryCardProps {
  category: ReportCategory;
  isExpanded: boolean;
  onToggle: () => void;
}

const useReportCategoryCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
      overflow: 'hidden',
    },
    cardContent: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      backgroundColor: 'transparent',
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    reportItemHeader: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
    },
    reportIcon: (iconColor: string) => ({
      width: theme.spacing(4),
      height: theme.spacing(4),
      borderRadius: '50%',
      backgroundColor: iconColor,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    }),
    reportIconText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      lineHeight: 1,
    },
    reportLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
      flex: 1,
      textAlign: 'left',
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    expandIcon: (isExpanded: boolean) => ({
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      transform: isExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
      transition: 'transform 0.2s ease',
      flexShrink: 0,
      marginLeft: 'auto',
      '& svg': {
        color: themeColors.white,
      },
    }),
    subItemsContainer: {
      ...commonStyles.flexColumnGap(1),
      ...commonStyles.mt(1.5),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
    },
    subItem: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      ...commonStyles.borderRadius(0.75),
      backgroundColor: alpha(themeColors.white, 0.03),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
        border: `1px solid ${alpha(themeColors.white, 0.15)}`,
      },
    },
    subItemArrow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
      '& svg': {
        color: themeColors.white,
      },
    },
    subItemLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  };
};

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
          <Box sx={styles.reportIcon(category.iconColor)}>
            <Typography sx={styles.reportIconText}>
              {category.iconInitials}
            </Typography>
          </Box>
          <Typography sx={styles.reportLabel}>{category.label}</Typography>
          <Box sx={styles.expandIcon(isExpanded)}>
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
