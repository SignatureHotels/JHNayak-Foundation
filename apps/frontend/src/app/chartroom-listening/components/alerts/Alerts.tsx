import { Box } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { alertsData, totalAlerts } from '../../mock-data/alerts';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';

const useAlertsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '339px',
      height: '401px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
    },
    alertsContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
  };
};

const Alerts = () => {
  const styles = useAlertsStyles();

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${ComponentColors.BORDER_DEFAULT}`}
      sx={styles.container}
    >
      <AlertsHeader totalAlerts={totalAlerts} />

      <Box sx={styles.alertsContainer}>
        {alertsData.map((alert) => (
          <AlertsCard key={alert.id} alert={alert} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default Alerts;
