import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useMemo } from 'react';

export const useStockAlerts = (stockId: number, enabled = true) => {
  // Use portfolio alerts API (portfolioId=1) and filter by stockId
  const query = portfolioQueries.alerts(1);
  const { data: allAlerts, isLoading, error, ...rest } = useApiQuery<
    PortfolioStocksMarketAlerts[]
  >(
    [...query.queryKey, 'stock', stockId], // Add stockId to query key for caching
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );

  // Filter alerts by stockId
  const stockAlerts = useMemo<PortfolioStocksMarketAlerts[]>(() => {
    if (!allAlerts || !stockId) {
      return [];
    }
    return allAlerts.filter((alert) => alert.stock_id === stockId);
  }, [allAlerts, stockId]);

  return {
    data: stockAlerts,
    isLoading,
    error,
    ...rest,
  };
};

