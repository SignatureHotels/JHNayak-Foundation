import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { AlertsCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { AlertData } from '../../utils/types';
import { usePortfolioAlerts } from '../../../../api-hooks/portfolio/usePortfolioAlerts';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';

const Alerts = () => {
  const styles = useAlertsStyles();
  const { data: portfolioAlerts, isLoading, error } = usePortfolioAlerts(1);

  // Map API response to AlertData format and sort by date (newest first)
  const alertsData = useMemo<AlertData[]>(() => {
    if (!portfolioAlerts || !Array.isArray(portfolioAlerts)) {
      return [];
    }
    return portfolioAlerts
      .map((item) => ({
        title: item.description || '',
        source: item.source || '',
        date: new Date(item.alert_date || item.created_at || ''),
        url: item.url || undefined,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime()); // Sort by date descending (newest first)
  }, [portfolioAlerts]);

  if (isLoading) {
    return (
      <CardLayout height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiBell} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Alerts
            </Typography>
          </Stack>
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (error) {
    return (
      <CardLayout height="100%">
        <Box sx={styles.container}>
          <Stack direction="row" sx={styles.headerStack}>
            <Icon path={mdiBell} size={1} color={styles.iconColor} />
            <Typography variant="h3" color="whiteText">
              Alerts
            </Typography>
          </Stack>
          <Box sx={styles.errorContainer}>
            <Typography variant="body2" color="error">
              Failed to load alerts
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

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
          {alertsData.length === 0 ? (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2" color="textSecondary">
                No alerts available
              </Typography>
            </Box>
          ) : (
            alertsData.map((alert, index) => (
            <AlertsCard key={`${alert.title}-${index}`} alert={alert} />
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
