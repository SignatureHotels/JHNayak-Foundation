import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors, ComponentIcons } from '../../utils/constants';
import { ReportCategory } from '../../utils/types';

interface ReportCategoryCardProps {
  category: ReportCategory;
  isExpanded: boolean;
  onToggle: () => void;
}

const useReportCategoryCardStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
      overflow: 'hidden',
    },
    cardContent: {
      display: 'flex',
      flexDirection: 'column',
      padding: theme.spacing(1.5, 2),
      backgroundColor: 'transparent',
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
      },
    },
    reportItemHeader: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
    },
    reportIcon: (iconColor: string) => ({
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      backgroundColor: iconColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }),
    reportIconText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1,
    },
    reportLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      flex: 1,
      textAlign: 'left',
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    expandIcon: (isExpanded: boolean) => ({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transform: isExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
      transition: 'transform 0.2s ease',
      flexShrink: 0,
      marginLeft: 'auto',
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    }),
    subItemsContainer: {
      display: 'flex',
      flexDirection: 'column',
      marginTop: theme.spacing(1.5),
      gap: theme.spacing(1),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
    },
    subItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1.5),
      padding: theme.spacing(1, 1.5),
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      borderRadius: theme.spacing(0.75),
      backgroundColor: 'rgba(255, 255, 255, 0.03)',
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: `1px solid rgba(255, 255, 255, 0.15)`,
      },
    },
    subItemArrow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    subItemLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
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
              path={ComponentIcons.ARROW_UP}
              size={0.8}
              color={ComponentColors.TEXT_WHITE}
            />
          </Box>
        </Box>
        {isExpanded && category.subItems && (
          <Box sx={styles.subItemsContainer}>
            {category.subItems.map((subItem) => (
              <Box key={subItem.id} sx={styles.subItem}>
                <Box sx={styles.subItemArrow}>
                  <Icon
                    path={ComponentIcons.ARROW_RIGHT}
                    size={0.7}
                    color={ComponentColors.TEXT_WHITE}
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
