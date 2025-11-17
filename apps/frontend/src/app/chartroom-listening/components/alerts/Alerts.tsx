import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { useAlertsStyles } from './Alerts.styles';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { alertsData, totalAlerts } from '../mock-data/alerts';
import { CardLayout } from '../../../../components/card-layout';

const Alerts = () => {
  const styles = useAlertsStyles();

  const getIconPath = (iconType: 'exclamation' | 'trending') => {
    return iconType === 'exclamation'
      ? ComponentIcons.ALERT
      : ComponentIcons.TRENDING_UP;
  };

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${ComponentColors.BORDER_DEFAULT}`}
      sx={styles.container}
    >
      {/* Header */}
      <Box sx={styles.header}>
        <Box sx={styles.headerLeft}>
          <Box sx={styles.alertIconContainer}>
            <Icon
              path={ComponentIcons.ALERT}
              size={0.9}
              color={ComponentColors.TEXT_WHITE}
            />
          </Box>
          <Typography sx={styles.headerTitle}>
            {ComponentLabels.ALERT}
          </Typography>
        </Box>
        <Box sx={styles.headerRight}>
          <Typography sx={styles.alertsCount}>
            {totalAlerts} {ComponentLabels.ALERTS}
          </Typography>
          <Box sx={styles.separator} />
        </Box>
      </Box>

      {/* Alerts List */}
      <Box sx={styles.alertsContainer}>
        {alertsData.map((alert) => (
          <Box key={alert.id} sx={styles.alertItem}>
            <Box sx={styles.alertIconCircle}>
              <Icon
                path={getIconPath(alert.icon)}
                size={0.75}
                color={ComponentColors.TEXT_WHITE}
              />
            </Box>
            <Typography sx={styles.alertMessage}>{alert.message}</Typography>
          </Box>
        ))}
      </Box>
    </CardLayout>
  );
};

export default Alerts;
