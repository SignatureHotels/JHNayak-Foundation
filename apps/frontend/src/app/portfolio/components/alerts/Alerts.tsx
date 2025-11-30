import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { AlertsCard } from './';
import { alertsData } from '../../dummy-data/alerts-data';
import { useAlertsStyles } from './Alerts.styles';
import { AlertData } from '../../utils/types';

interface AlertsProps {
  data?: AlertData[];
}

const Alerts = ({ data = alertsData }: AlertsProps) => {
  const styles = useAlertsStyles();

  return (
    <CardLayout height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiBell} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            Alerts
          </Typography>
        </Stack>
        <Box sx={styles.alertsList}>
          {data.map((alert, index) => (
            <AlertsCard key={`${alert.title}-${index}`} alert={alert} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
