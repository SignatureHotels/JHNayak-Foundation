import { mdiBell } from '@mdi/js';
import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { AlertsCard } from './';
import { useAlertsStyles } from './Alerts.styles';
import { usePortfolioAlerts } from '../../../../api-hooks/portfolio/usePortfolioAlerts';
import { useMemo } from 'react';
import { LoadingFallbackComponents } from '../../../../components';
import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';

const Alerts = () => {
  const styles = useAlertsStyles();
  const { data: portfolioAlerts, isLoading, error } = usePortfolioAlerts(1);

  // Sort by date (newest first) using API data directly
  const sortedAlerts = useMemo<PortfolioStocksMarketAlerts[]>(() => {
    if (!portfolioAlerts || !Array.isArray(portfolioAlerts)) {
      return [];
    }
    return [...portfolioAlerts].sort((a, b) => {
      const dateA = a.alert_date || a.created_at || '';
      const dateB = b.alert_date || b.created_at || '';
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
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
          {sortedAlerts.length === 0 ? (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2" color="textSecondary">
                No alerts available
              </Typography>
            </Box>
          ) : (
            sortedAlerts.map((alert, index) => (
              <AlertsCard
                key={`${alert.alert_id || alert.description}-${index}`}
                alert={alert}
              />
            ))
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default Alerts;
