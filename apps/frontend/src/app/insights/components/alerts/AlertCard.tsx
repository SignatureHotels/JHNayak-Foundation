import React from 'react';
import { Box, Typography } from '@mui/material';
import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import { formatShortDate } from '../../../../utils';
import { useAlertCardStyles } from './Alerts.styles';

interface AlertCardProps {
  alert: PortfolioStocksMarketAlerts;
}

// Map severity to priority and get color
const getPriorityFromSeverity = (severity?: string | null): {
  priority: 'High' | 'Medium' | 'Low';
  color: string;
} => {
  if (!severity) {
    return { priority: 'Low', color: themeColors.white };
  }

  const severityLower = severity.toLowerCase();
  if (severityLower.includes('high') || severityLower.includes('critical')) {
    return { priority: 'High', color: themeColors.red };
  } else if (severityLower.includes('medium') || severityLower.includes('moderate')) {
    return { priority: 'Medium', color: themeColors.warning };
  } else {
    return { priority: 'Low', color: themeColors.green };
  }
};

const AlertCard: React.FC<AlertCardProps> = ({ alert }) => {
  const styles = useAlertCardStyles();
  const { priority, color } = getPriorityFromSeverity(alert.severity);
  // User requested to prioritize alert_date
  const dateString = alert.alert_date || '';

  const isNews = alert.alert_type === 'NEWS' && !!alert.url;

  const handleClick = () => {
    if (isNews && alert.url) {
      window.open(alert.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Box
      sx={{
        ...(styles.alertItem as any),
        cursor: isNews ? 'pointer' : 'default',
        '&:hover': isNews
          ? { backgroundColor: 'rgba(255, 255, 255, 0.05)' }
          : undefined,
      }}
      onClick={handleClick}
    >
      {/* Priority and Source Row */}
      <Box sx={styles.alertHeader}>
        <Box sx={styles.priorityContainer}>
          <Box sx={styles.getPriorityDot(color)} />
          <Typography variant="body2" sx={styles.getPriorityText(color)}>
            {priority}
          </Typography>
        </Box>
        <Typography variant="body2" sx={styles.source}>
          {alert.source || ''}
        </Typography>
      </Box>

      {/* Description (headline) */}
      <Typography variant="body2" sx={styles.headline}>
        {alert.description || ''}
      </Typography>

      {/* Date */}
      <Box sx={styles.alertFooter}>
        <Typography variant="body2" sx={styles.date}>
          {formatShortDate(dateString)}
        </Typography>
      </Box>
    </Box>
  );
};

export default AlertCard;
