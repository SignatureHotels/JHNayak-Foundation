import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { AlertData } from '../../utils/types';
import {
  ComponentColors,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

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
      width: '8px',
      height: '8px',
      borderRadius: '50%',
    },
    priorityText: {
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
    },
    source: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
    },
    headline: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
    },
    alertFooter: {
      display: 'flex',
      justifyContent: 'flex-end',
    },
    date: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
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
      return ComponentColors.ALERT_HIGH;
    case 'Medium':
      return ComponentColors.ALERT_MEDIUM;
    case 'Low':
      return ComponentColors.ALERT_LOW;
    default:
      return ComponentColors.TEXT_WHITE;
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
        <Typography variant="body2" color="whiteText" sx={styles.source}>
          {alert.source}
        </Typography>
      </Box>

      {/* Headline */}
      <Typography variant="body2" color="whiteText" sx={styles.headline}>
        {alert.headline}
      </Typography>

      {/* Date */}
      <Box sx={styles.alertFooter}>
        <Typography variant="body2" color="whiteText" sx={styles.date}>
          {alert.date}
        </Typography>
      </Box>
    </Box>
  );
};

export default AlertCard;

