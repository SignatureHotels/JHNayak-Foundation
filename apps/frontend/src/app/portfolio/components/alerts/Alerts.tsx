import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import Icon from '@mdi/react';
import AlertsCard from './AlertsCard';
import { alertsData } from '../../dummy-data/alerts-data';

const Alerts = () => {
  return (
    <CardLayout height={'100%'}>
      <Box height={'100%'}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon path={mdiBell} size={1} color={themeColors.white} />
          <Typography variant="h3" color="whiteText">
            Alerts
          </Typography>
        </Stack>
        <Box paddingTop={2} display="flex" flexDirection="column" gap={2}>
          {alertsData.map((alert) => (
            <AlertsCard key={alert.title} alert={alert} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
