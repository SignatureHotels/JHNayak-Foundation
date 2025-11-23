import { Box } from '@mui/material';
import { alertsData, totalAlerts } from '../../mock-data/alerts';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';

const Alerts = () => {
  const styles = useAlertsStyles();

  return (
    <CardLayout
      variant="black"
      padding={0}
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
