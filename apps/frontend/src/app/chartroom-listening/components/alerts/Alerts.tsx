import { Box, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { alertsData, totalAlerts } from '../../mock-data/alerts';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';

const useAlertsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: theme.spacing(42.375), // 339px / 8 = 42.375
      height: theme.spacing(50.125), // 401px / 8 = 50.125
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    alertsContainer: {
      ...commonStyles.flexColumnGap(0),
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
