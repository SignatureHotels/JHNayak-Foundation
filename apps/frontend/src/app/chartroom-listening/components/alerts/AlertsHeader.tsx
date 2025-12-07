import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useAlertsHeaderStyles } from './Alerts.styles';

interface AlertsHeaderProps {
  totalAlerts: number;
}

const AlertsHeader = ({ totalAlerts }: AlertsHeaderProps) => {
  const styles = useAlertsHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.alertIconContainer}>
          <Icon
            path={COMPONENT_ICONS.ALERT}
            size={0.9}
            color={themeColors.white}
          />
        </Box>
        <Typography variant="body2" sx={styles.headerTitle}>
          {COMPONENT_LABELS.ALERT}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography variant="body2" sx={styles.alertsCount}>
          {totalAlerts} {COMPONENT_LABELS.ALERTS}
        </Typography>
        <Box sx={styles.separator} />
      </Box>
    </Box>
  );
};

export default AlertsHeader;
