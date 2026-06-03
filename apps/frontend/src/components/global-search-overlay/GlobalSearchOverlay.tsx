import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { useNavigate, useLocation } from 'react-router';
import Icon from '@mdi/react';
import { mdiTrendingUp } from '@mdi/js';
import { useGlobalSearchOverlayStyles } from './GlobalSearchOverlay.styles';
import { RecommendationCard } from './components/RecommendationCard';
import { useGlobalWatchlist } from '../../api-hooks/portfolio/useGlobalWatchlist';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useUserMarkets } from '../../api-hooks/users/useUserMarkets';

import { useHistoricalPriceEod } from '../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../api-hooks/insights/useRealtimePrices';
import {
  calculateIntradayChange,
  resolveDayChangePctWithYfinanceFallback,
} from '../../utils';
import {
  shouldPollIntradayForInsights,
  INTRADAY_GRID_REFETCH_MS,
  INTRADAY_GRID_STALE_TIME_MS,
} from '../../app/portfolio/utils/equityMarketSession';

interface GlobalSearchOverlayProps {
  onClose: () => void;
  searchQuery?: string;
}

const GlobalSearchOverlay: React.FC<GlobalSearchOverlayProps> = ({
  onClose,
  searchQuery = '',
}) => {
  const styles = useGlobalSearchOverlayStyles();
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch stocks that are present in the user's portfolios (Watchlist/Global view source)
  const { data: profile } = useProfile();
  const { data: stockDetails = [], isLoading: isWatchlistLoading } =
    useGlobalWatchlist(profile?.user_id || 0);
  const { data: userMarketsResponse, isLoading: isMarketsLoading } =
    useUserMarkets(profile?.user_id || 0);

  const isLoading = isWatchlistLoading || isMarketsLoading;

  const uniqueStocks = useMemo(() => {
    if (!stockDetails) return [];

    const userMarkets = userMarketsResponse?.markets || [];

    // If data is still loading or undefined, we don't have enough info to grant access.
    // However, if it's explicitly an empty array from a SUCCESSFUL response,
    // it means no restrictions were assigned (Default to Global).
    // Match PortfolioPage logic: if 'Global' is assigned or no restrictions are present, grant full access.
    const hasFullAccess =
      userMarkets.includes('Global') || userMarkets.length === 0;

    const seen = new Set();
    let filtered = stockDetails.filter((stock) => {
      // One row per catalog symbol (same as grid Ticker column), not listing-only key
      const rowKey = (stock.canonical_ticker || stock.ticker || '').trim();
      const country = stock.country_name_display || stock.country_name;

      // Check uniqueness
      if (!rowKey || seen.has(rowKey)) return false;

      // Check market authorization
      const isAuthorized =
        hasFullAccess || (!!country && userMarkets.includes(country));
      if (!isAuthorized) return false;

      seen.add(rowKey);
      return true;
    });

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (stock) =>
          stock.ticker?.toLowerCase().includes(lowerQuery) ||
          stock.canonical_ticker?.toLowerCase().includes(lowerQuery) ||
          stock.company_name?.toLowerCase().includes(lowerQuery)
      );
    }

    const sorted = filtered.sort(
      (a, b) => (a.stock_id || 0) - (b.stock_id || 0)
    );

    // Custom requirement: Swap positions of '0853.HK' and '9618.HK'
    const microportIndex = sorted.findIndex((s) => s.ticker === '0853.HK');
    const jdIndex = sorted.findIndex((s) => s.ticker === '9618.HK');

    if (microportIndex !== -1 && jdIndex !== -1) {
      const temp = sorted[microportIndex];
      sorted[microportIndex] = sorted[jdIndex];
      sorted[jdIndex] = temp;
    }

    // Show all results as requested for the global view
    return sorted;
  }, [stockDetails, searchQuery, userMarketsResponse]);

  /** Listing symbols for FMP (same as StocksGrid viewport) — not shown in the card title */
  const allTickers = useMemo(() => {
    return uniqueStocks
      .map((s) => (s.ticker || s.canonical_ticker || '').trim())
      .filter(Boolean);
  }, [uniqueStocks]);

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForInsights('Global');
  }, [sessionClock]);

  // Fetch EOD data for consistency
  const { data: eodDataMap = {} } = useHistoricalPriceEod(
    allTickers,
    7,
    allTickers.length > 0
  );

  // Realtime: poll only when any major session is open (many tickers — use grid-style cadence)
  const { data: realtimeDataMap = {} } = useRealtimePrices(
    allTickers,
    allTickers.length > 0,
    {
      refetchInterval: pollIntraday ? INTRADAY_GRID_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_GRID_STALE_TIME_MS : 60_000,
    }
  );

  const handleSelectTicker = (ticker: string) => {
    const isStockAnalysis = location.pathname.startsWith('/stock-analysis');
    const targetPath = isStockAnalysis
      ? location.pathname
      : '/stock-analysis/insights';
    navigate(`${targetPath}?ticker=${encodeURIComponent(ticker)}`);
    onClose();
  };

  const formatPrice = (price: number | undefined, currency = 'USD') => {
    if (price === undefined || price === null) return '-';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
      }).format(price);
    } catch {
      // Fallback if currency code is invalid
      return `${currency} ${price.toFixed(2)}`;
    }
  };

  /** Day % + live price: use `ticker` (ingest listing) for realtime/EOD map keys, like the grid. */
  const getIntradayDisplay = (stock: {
    canonical_ticker?: string | null;
    ticker?: string | null;
    day_price_change_pct?: number | null;
    yfinance_change_pct?: number | null;
    last_price_local_curr?: number | null;
    local_currency?: string | null;
  }) => {
    const fallbackChangePct = resolveDayChangePctWithYfinanceFallback(
      stock.day_price_change_pct,
      stock.yfinance_change_pct
    );
    const feedSymbol = (stock.ticker || stock.canonical_ticker || '').trim();
    if (!feedSymbol || !pollIntraday) {
      return {
        changePct: fallbackChangePct,
        priceValue: stock.last_price_local_curr,
      };
    }

    const eodRecords = eodDataMap[feedSymbol];
    const intradayRecords = realtimeDataMap[feedSymbol];

    const {
      percentChange: calculatedChangePct,
      status: calcStatus,
      currentPrice,
    } = calculateIntradayChange(intradayRecords, eodRecords);

    if (calcStatus !== 'ok') {
      return {
        changePct: fallbackChangePct,
        priceValue: stock.last_price_local_curr,
      };
    }

    return {
      changePct: calculatedChangePct,
      priceValue: currentPrice ?? stock.last_price_local_curr,
    };
  };

  return (
    <Box sx={styles.overlayContainer}>
      {/* Recommendations Section */}
      <Box>
        <Typography sx={styles.sectionTitle}>
          <Icon path={mdiTrendingUp} size={0.8} />
          Recommendation For You
        </Typography>
        <Box sx={styles.recommendationsGrid}>
          {isLoading
            ? // Loading Skeletons
              Array.from(new Array(3)).map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rectangular"
                  height={100}
                  sx={{ borderRadius: 2, bgcolor: 'grey.800' }}
                />
              ))
            : uniqueStocks.map((stock) => {
                const { changePct, priceValue } = getIntradayDisplay(stock);
                const displayTicker =
                  stock.canonical_ticker || stock.ticker || '';
                return (
                  <RecommendationCard
                    key={stock.stock_id}
                    ticker={displayTicker}
                    name={stock.company_name || ''}
                    price={formatPrice(
                      priceValue ?? undefined,
                      stock.local_currency || 'USD'
                    )}
                    changePercent={changePct}
                    onClick={() => handleSelectTicker(displayTicker)}
                  />
                );
              })}
        </Box>
      </Box>
    </Box>
  );
};

export default GlobalSearchOverlay;
