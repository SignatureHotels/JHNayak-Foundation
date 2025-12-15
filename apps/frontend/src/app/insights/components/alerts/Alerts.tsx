import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { AlertCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { useStockAlerts } from '../../../../api-hooks/insights/useStockAlerts';
import { useMemo } from 'react';

interface AlertsProps {
  stockId: number;
}

const Alerts = ({ stockId }: AlertsProps) => {
  const styles = useAlertsStyles();
  const { data: alerts = [], isLoading } = useStockAlerts(stockId);

  // Sort by date (newest first)
  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      const dateA = a.alert_date || a.created_at || '';
      const dateB = b.alert_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }, [alerts]);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.contentWrapper}>
        <SectionHeader title={COMPONENT_LABELS.ALERTS} innerHeader />
        <Box sx={styles.divider} />
        <Box sx={styles.alertsList}>
          {sortedAlerts.length === 0 ? (
            <Box sx={{ padding: 2 }}>
              <Box sx={{ color: 'text.secondary', textAlign: 'center' }}>
                No alerts available
              </Box>
            </Box>
          ) : (
            sortedAlerts.map((alert, index) => (
              <Box key={alert.alert_id || index}>
                <AlertCard alert={alert} />
                {index < sortedAlerts.length - 1 && <Box sx={styles.divider} />}
              </Box>
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
