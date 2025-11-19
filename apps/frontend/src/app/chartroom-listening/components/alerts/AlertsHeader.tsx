import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import { ComponentIcons, ComponentLabels, ComponentColors } from '../../utils/constants';

interface AlertsHeaderProps {
  totalAlerts: number;
}

const useAlertsHeaderStyles = () => {
  const theme = useTheme();

  return {
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    alertIconContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '20px',
      height: '20px',
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    headerRight: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    alertsCount: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
    },
    separator: {
      width: '1px',
      height: '12px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
    },
  };
};

const AlertsHeader = ({ totalAlerts }: AlertsHeaderProps) => {
  const styles = useAlertsHeaderStyles();

  return (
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
  );
};

export default AlertsHeader;

