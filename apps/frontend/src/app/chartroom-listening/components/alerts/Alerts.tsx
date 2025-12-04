import { useMemo } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import AlertsHeader from './AlertsHeader';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useChatroomStocksAlerts } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';
import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';

const Alerts = () => {
  const styles = useAlertsStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);

  // Find stockId from ticker, default to 1 for testing
  const stockId = useMemo<number>(() => {
    if (!ticker || !portfolioStocks || portfolioStocks.length === 0) {
      return 1; // Default stockId for testing
    }
    const stock = portfolioStocks.find(
      (s) => s.ticker?.toLowerCase() === ticker.toLowerCase()
    );
    return stock?.stock_id ?? 1; // Default to 1 if stock not found
  }, [ticker, portfolioStocks]);

  // Fetch alerts from API
  const { data: alerts = [], isLoading } = useChatroomStocksAlerts(stockId);

  // API returns alerts ordered by alert_date DESC, created_at DESC (newest first)
  // Use data directly - newest alerts are already on top
  const sortedAlerts = useMemo<ChatroomStocksAlerts[]>(() => {
    return alerts;
  }, [alerts]);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <AlertsHeader totalAlerts={alerts.length} />

      <Box sx={styles.alertsContainer}>
        {isLoading ? (
          <Box sx={styles.loadingContainer}>Loading alerts...</Box>
        ) : sortedAlerts.length === 0 ? (
          <Box sx={styles.emptyContainer}>No alerts available</Box>
        ) : (
          sortedAlerts.map((alert) => (
            <AlertsCard key={alert.alert_id} alert={alert} />
          ))
        )}
      </Box>
    </CardLayout>
  );
};

export default Alerts;
