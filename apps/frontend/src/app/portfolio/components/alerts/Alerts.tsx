import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import Icon from '@mdi/react';
import AlertsCard from './AlertsCard';
import { alertsData } from '../../dummy-data/alerts-data';

const useAlertsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      height: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.white,
    alertsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
    },
  };
};

const Alerts = () => {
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
          {alertsData.map((alert) => (
            <AlertsCard key={alert.title} alert={alert} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
