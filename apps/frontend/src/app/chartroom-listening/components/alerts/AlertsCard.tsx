import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { Alert } from '../../mock-data/alerts';

interface AlertsCardProps {
  alert: Alert;
}

const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      padding: theme.spacing(1.5, 2),
    },
    alertIconCircle: {
      ...commonStyles.flexAlignCenter,
      width: theme.spacing(3),
      height: theme.spacing(3),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.grey1),
      flexShrink: 0,
    },
    alertMessage: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '13px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
