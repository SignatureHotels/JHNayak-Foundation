import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import { ComponentIcons, ComponentColors } from '../../utils/constants';
import { Alert } from '../../mock-data/alerts';

interface AlertsCardProps {
  alert: Alert;
}

const useAlertsCardStyles = () => {
  const theme = useTheme();

  return {
    alertItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing(1),
      padding: theme.spacing(1.5, 2),
    },
    alertIconCircle: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.BG_GREY1,
      flexShrink: 0,
    },
    alertMessage: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.4,
      flex: 1,
      minWidth: 0,
    },
  };
};

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  const getIconPath = (iconType: 'exclamation' | 'trending') => {
    return iconType === 'exclamation'
      ? ComponentIcons.ALERT
      : ComponentIcons.TRENDING_UP;
  };

  return (
    <Box sx={styles.alertItem}>
      <Box sx={styles.alertIconCircle}>
        <Icon
          path={getIconPath(alert.icon)}
          size={0.75}
          color={ComponentColors.TEXT_WHITE}
        />
      </Box>
      <Typography sx={styles.alertMessage}>{alert.message}</Typography>
    </Box>
  );
};

export default AlertsCard;
