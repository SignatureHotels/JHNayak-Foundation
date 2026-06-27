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
  const ticker = (searchParams.get('ticker') || '').trim();

  // Fetch user global watchlist to get default stock or lookup if necessary
  const { data: portfolioStocks, isLoading: isLoadingPortfolio } = useGlobalWatchlist(profile?.user_id || 0);

  // Fetch specific stock details if ticker is provided (handles stocks outside portfolio)
  const { data: stockDetails, isLoading: isLoadingDetails } = useStocksDetails(ticker, !!ticker);

  // Determine which data source to use
  const { stockId, stockData } = useMemo<{
    stockId: number;
    stockData: PortfolioStocksDetails | StocksDetails | null;
  }>(() => {
    // 1. If ticker is present, use the specific stock details (from our lookup API)
    if (ticker) {
      if (stockDetails && stockDetails.stock_id) {
        return {
          stockId: stockDetails.stock_id,
          stockData: stockDetails,
        };
      }

      // Fallback: search in already loaded portfolio stocks (watchlist)
      if (portfolioStocks) {
        const match = portfolioStocks.find(
          (s) =>
            s.canonical_ticker?.toLowerCase() === ticker.toLowerCase() ||
            s.ticker?.toLowerCase() === ticker.toLowerCase()
        );
        if (match) {
          return { stockId: match.stock_id ?? defaultStockId, stockData: match };
        }
      }

      // If we are still loading, don't fallback to default ID yet to avoid "Stock ID 1" flash
      if (isLoadingDetails || isLoadingPortfolio) {
        return { stockId: 0, stockData: null };
      }

      // If ticker not found anywhere, default to ID 1 or passed default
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

  }, [
    ticker,
    portfolioStocks,
    stockDetails,
    defaultStockId,
    isLoadingDetails,
    isLoadingPortfolio,
  ]);

  return {
    ticker,
    /** Ticker used for API/data fetches — never canonical_ticker. */
    dataTicker: ticker || stockData?.ticker || '',
    providerTicker: ticker || stockData?.ticker || '',
    stockId,
    stockData,
    isLoading: ticker ? isLoadingDetails : isLoadingPortfolio,
  };
};

