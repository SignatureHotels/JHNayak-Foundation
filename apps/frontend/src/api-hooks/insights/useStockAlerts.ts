import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { usePortfolioAlerts } from '../portfolio/usePortfolioAlerts';
import { useMemo } from 'react';

export const useStockAlerts = (stockId: number, enabled = true) => {
  // Use portfolio alerts infinite hook (portfolioId=1)
  // We fetch a larger batch (250) to increase chance of finding stock-specific alerts
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = usePortfolioAlerts(1, 250);

  const allAlerts = useMemo(() => {
    return data?.pages.flatMap((p) => p.data) || [];
  }, [data]);

  // Filter alerts by stockId
  const stockAlerts = useMemo<PortfolioStocksMarketAlerts[]>(() => {
    if (!allAlerts || !stockId) {
      return [];
    }
    return allAlerts.filter((alert) => alert.stock_id === stockId);
  }, [allAlerts, stockId]);

  return {
    data: stockAlerts,
    isLoading: enabled ? isLoading : false,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  };
};
