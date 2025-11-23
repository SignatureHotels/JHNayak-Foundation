import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { AlertData } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatShortDate } from '../../../../utils';

const useAlertCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.paddingY(1.5),
    },
    alertHeader: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    priorityContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    priorityDot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
    },
    priorityText: {
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    source: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    headline: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
    },
    alertFooter: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
    },
    date: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
  };
};

interface AlertCardProps {
  alert: AlertData;
}

// Get priority color
const getPriorityColor = (priority: AlertData['priority']) => {
  switch (priority) {
    case 'High':
      return themeColors.red;
    case 'Medium':
      return themeColors.warning;
    case 'Low':
      return themeColors.green;
    default:
      return themeColors.white;
  }
};

const AlertCard: React.FC<AlertCardProps> = ({ alert }) => {
  const styles = useAlertCardStyles();

  return (
    <Box sx={styles.alertItem}>
      {/* Priority and Source Row */}
      <Box sx={styles.alertHeader}>
        <Box sx={styles.priorityContainer}>
          <Box
            sx={{
              ...styles.priorityDot,
              backgroundColor: getPriorityColor(alert.priority),
            }}
          />
          <Typography
            variant="body2"
            sx={{
              ...styles.priorityText,
              color: getPriorityColor(alert.priority),
            }}
          >
            {alert.priority}
          </Typography>
        </Box>
        <Typography variant="body2" sx={styles.source}>
          {alert.source}
        </Typography>
      </Box>

      {/* Headline */}
      <Typography variant="body2" sx={styles.headline}>
        {alert.headline}
      </Typography>

      {/* Date */}
      <Box sx={styles.alertFooter}>
        <Typography variant="body2" sx={styles.date}>
          {formatShortDate(alert.date)}
        </Typography>
      </Box>
    </Box>
  );
};

export default AlertCard;
