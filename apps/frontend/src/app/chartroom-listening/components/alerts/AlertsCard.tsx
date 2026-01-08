import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { format } from 'date-fns';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';
import { useAlertsCardStyles } from './Alerts.styles';

interface AlertsCardProps {
  alert: ChatroomStocksAlerts;
}

// Determine icon type based on alert_type or severity
const getIconType = (
  alertType?: string,
  severity?: string
): 'exclamation' | 'trending' => {
  const type = (alertType || '').toLowerCase();
  const sev = (severity || '').toLowerCase();

  // Use exclamation for critical/warning/error alerts
  if (
    type.includes('warning') ||
    type.includes('critical') ||
    type.includes('error') ||
    type.includes('alert') ||
    sev === 'high' ||
    sev === 'critical'
  ) {
    return 'exclamation';
  }

  // Default to trending for other alerts
  return 'trending';
};

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  const iconType = useMemo(() => {
    return getIconType(alert.alert_type, alert.severity);
  }, [alert.alert_type, alert.severity]);

  const getIconPath = (type: 'exclamation' | 'trending') => {
    return type === 'exclamation'
      ? COMPONENT_ICONS.ALERT
      : COMPONENT_ICONS.TRENDING_UP;
  };

  // Use description from API, fallback to empty string
  const alertMessage = alert.description || '';

  // Determine severity color
  const getSeverityColor = (severity?: string) => {
    const sev = (severity || '').toLowerCase();
    if (sev === 'high' || sev === 'critical') return themeColors.red;
    if (sev === 'medium') return themeColors.warning; // or orange
    if (sev === 'low') return themeColors.green;
    return themeColors.textSecondary;
  };

  const severityColor = getSeverityColor(alert.severity);
  const severityText = alert.severity || 'Medium'; // Default to Medium if missing

  return (
    <Box sx={styles.alertItem}>
      <Box sx={styles.alertIconCircle}>
        <Icon
          path={getIconPath(iconType)}
          size={0.75}
          color={themeColors.white}
        />
      </Box>
      <Box sx={styles.alertContent}>
        <Typography
          variant="caption"
          sx={{
            ...styles.alertSeverity,
            color: severityColor,
          }}
        >
          {severityText}
        </Typography>
        <Typography variant="body2" sx={styles.alertMessage}>
          {alertMessage}
        </Typography>
        {(alert.source || alert.alert_date) && (
          <Box sx={styles.alertFooter}>
            {alert.source && (
              <Typography variant="body2" sx={styles.alertSource}>
                {alert.source}
              </Typography>
            )}
            {alert.alert_date && (
              <Typography variant="body2" sx={styles.alertDate}>
                {format(new Date(alert.alert_date), 'MMM d, yyyy')}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default AlertsCard;
