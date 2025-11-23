import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { Alert } from '../../mock-data/alerts';
import { useAlertsCardStyles } from './AlertsCard.styles';

interface AlertsCardProps {
  alert: Alert;
}

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  const getIconPath = (iconType: 'exclamation' | 'trending') => {
    return iconType === 'exclamation'
      ? COMPONENT_ICONS.ALERT
      : COMPONENT_ICONS.TRENDING_UP;
  };

  return (
    <Box sx={styles.alertItem}>
      <Box sx={styles.alertIconCircle}>
        <Icon
          path={getIconPath(alert.icon)}
          size={0.75}
          color={themeColors.white}
        />
      </Box>
      <Typography sx={styles.alertMessage}>{alert.message}</Typography>
    </Box>
  );
};

export default AlertsCard;
