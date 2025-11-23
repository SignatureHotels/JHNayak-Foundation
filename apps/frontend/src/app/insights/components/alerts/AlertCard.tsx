import React from 'react';
import { Box, Typography } from '@mui/material';
import { AlertData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import { formatShortDate } from '../../../../utils';
import { useAlertCardStyles } from './AlertCard.styles';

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
