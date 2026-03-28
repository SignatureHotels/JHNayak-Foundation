import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { useGlobalWatchlist } from '../api-hooks/portfolio/useGlobalWatchlist';
import { useProfile } from '../api-hooks/auth/useAuth';
import { useStocksDetails } from '../api-hooks/insights/useStocksDetails';
import { PortfolioStocksDetails, StocksDetails } from '@ef-workspace/shared-utility';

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
  const { data: profile } = useProfile();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Fetch user global watchlist to get default stock or lookup if necessary
  const { data: portfolioStocks, isLoading: isLoadingPortfolio } = useGlobalWatchlist(profile?.user_id || 0);

  // Fetch specific stock details if ticker is provided (handles stocks outside portfolio)
  const { data: stockDetails, isLoading: isLoadingDetails } = useStocksDetails(ticker, !!ticker);

  // Determine which data source to use
  const { stockId, stockData } = useMemo<{
    stockId: number;
    stockData: PortfolioStocksDetails | StocksDetails | null;
  }>(() => {
    // 1. If ticker is present, use the specific stock details
    if (ticker) {
      if (stockDetails && stockDetails.stock_id) {
        return {
          stockId: stockDetails.stock_id,
          stockData: stockDetails,
        };
      }
      // If stockDetails is loading or failed but we have it in portfolio, we could fallback, 
      // but stockDetails is authoritative for ID resolution by ticker.
      // However, let's check portfolio list just in case useStocksDetails is slow but portfolio is ready
      if (portfolioStocks) {
        const match = portfolioStocks.find(s => s.ticker?.toLowerCase() === ticker.toLowerCase());
        if (match) {
          return { stockId: match.stock_id ?? defaultStockId, stockData: match };
        }
      }
      // If logic reaches here, we might be loading or invalid ticker
      // Return default only if completely failing? No, keep it null so UI waits or shows error?
      // For safety, default to defaultStockId if we can't find anything
      return { stockId: defaultStockId, stockData: null };
    }

    // 2. If no ticker, use portfolio defaults (logic preserved)
    if (!portfolioStocks || portfolioStocks.length === 0) {
      return { stockId: defaultStockId, stockData: null };
    }

    // Try to find defaultStockId
    const stockWithDefaultId = portfolioStocks.find(
      (stock) => stock.stock_id === defaultStockId
    );
    if (stockWithDefaultId) {
      return {
        stockId: defaultStockId,
        stockData: stockWithDefaultId,
      };
    }

    // Sort by stock_id and get first
    const sortedStocks = [...portfolioStocks].sort(
      (a, b) => (a.stock_id ?? 0) - (b.stock_id ?? 0)
    );
    const firstStock = sortedStocks[0];
    return {
      stockId: firstStock?.stock_id ?? defaultStockId,
      stockData: firstStock ?? null,
    };

  }, [ticker, portfolioStocks, stockDetails, defaultStockId]);

  return {
    ticker,
    stockId,
    stockData,
    isLoading: ticker ? isLoadingDetails : isLoadingPortfolio,
  };
};

