import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { usePortfolioStocksDetails } from '../api-hooks/portfolio/usePortfolioStocksDetails';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';

/**
 * Custom hook to convert ticker from URL to stockId
 * 
 * @param defaultStockId - Default stockId to use if no ticker is provided (default: 1)
 * @returns Object containing ticker, stockId, stockData, and loading state
 * 
 * @example
 * const { ticker, stockId, stockData, isLoading } = useStockFromTicker();
 */
export const useStockFromTicker = (defaultStockId = 1) => {
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks, isLoading } = usePortfolioStocksDetails(1);

  // Find stockId from ticker, default to provided defaultStockId
  const { stockId, stockData } = useMemo<{
    stockId: number;
    stockData: PortfolioStocksDetails | null;
  }>(() => {
    if (!ticker || !portfolioStocks || portfolioStocks.length === 0) {
      // If no ticker provided, try to find stock_id: defaultStockId (usually 1)
      // or fallback to first stock sorted by stock_id
      if (portfolioStocks && portfolioStocks.length > 0) {
        const stockWithDefaultId = portfolioStocks.find(
          (stock) => stock.stock_id === defaultStockId
        );
        if (stockWithDefaultId) {
          return {
            stockId: defaultStockId,
            stockData: stockWithDefaultId,
          };
        }
        // If default stock_id not found, sort by stock_id and get the first one
        const sortedStocks = [...portfolioStocks].sort(
          (a, b) => (a.stock_id ?? 0) - (b.stock_id ?? 0)
        );
        const firstStock = sortedStocks[0];
        return {
          stockId: firstStock?.stock_id ?? defaultStockId,
          stockData: firstStock ?? null,
        };
      }
      return {
        stockId: defaultStockId,
        stockData: null,
      };
    }

    const stock = portfolioStocks.find(
      (s) => s.ticker?.toLowerCase() === ticker.toLowerCase()
    );

    return {
      stockId: stock?.stock_id ?? defaultStockId,
      stockData: stock ?? null,
    };
  }, [ticker, portfolioStocks, defaultStockId]);

  return {
    ticker,
    stockId,
    stockData,
    isLoading,
  };
};

