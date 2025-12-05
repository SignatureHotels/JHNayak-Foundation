import { Box } from '@mui/material';
import { alertsData } from '../../mock-data/alerts';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { AlertCard } from './';
import { useAlertsStyles } from './Alerts.styles';

interface AlertsProps {
  stockId: number;
}

const Alerts = ({ stockId }: AlertsProps) => {
  const styles = useAlertsStyles();

  // TODO: Replace mock data with API call using stockId
  // const { data: alerts = [] } = useStockAlerts(stockId);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={COMPONENT_LABELS.ALERTS} innerHeader />
      <Box sx={styles.divider} />
      <Box sx={styles.alertsList}>
        {alertsData.map((alert, index) => (
          <Box key={alert.id}>
            <AlertCard alert={alert} />
            {index < alertsData.length - 1 && <Box sx={styles.divider} />}
          </Box>
        ))}
      </Box>
    </CardLayout>
  );
};

export default Alerts;
