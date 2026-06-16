import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router';
import Icon from '@mdi/react';
import { mdiTrendingUp } from '@mdi/js';
import { useGlobalSearchOverlayStyles } from './GlobalSearchOverlay.styles';
import { RecommendationCard } from './components/RecommendationCard';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useUserMarkets } from '../../api-hooks/users/useUserMarkets';
import { getUserDefaultPortfolioStocksDetails } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

import { useHistoricalPriceEod } from '../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../api-hooks/insights/useRealtimePrices';
import {
  calculateIntradayChange,
  getPercentDisplayDecimals,
  getPriceDisplayDecimals,
  resolveStockPriceDisplay,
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
  const apiClient = useApiClient();

  // Fetch user-owned portfolio holdings plus the shared default portfolio, scoped by assigned markets.
  const { data: profile } = useProfile();
  const { data: portfolioStocksResponse, isLoading: isPortfolioStocksLoading } =
    useQuery({
      queryKey: [
        'global-search-overlay',
        'user-default-portfolio-stocks',
        profile?.user_id,
      ],
      queryFn: () =>
        getUserDefaultPortfolioStocksDetails(
          apiClient,
          'Global',
          profile?.user_id,
          400,
          0,
          undefined,
          false
        ),
      enabled: !!profile?.user_id,
      staleTime: 300000,
    });
  const { isLoading: isMarketsLoading } = useUserMarkets(profile?.user_id || 0);
  const stockDetails = portfolioStocksResponse?.data || [];

  const isLoading = isPortfolioStocksLoading || isMarketsLoading;

  const uniqueStocks = useMemo(() => {
    if (!stockDetails) return [];

    const seen = new Set<string>();
    let filtered = stockDetails.filter((stock) => {
      // One row per catalog symbol (same as grid Ticker column), not listing-only key
      const rowKey = (stock.canonical_ticker || stock.ticker || '').trim();

      // Check uniqueness
      if (!rowKey || seen.has(rowKey)) return false;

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
  }, [stockDetails, searchQuery]);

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

  const formatPrice = (
    price: number | undefined,
    currency = 'USD',
    decimals = 2
  ) => {
    if (price === undefined || price === null) return '-';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(price);
    } catch {
      // Fallback if currency code is invalid
      return `${currency} ${price.toFixed(decimals)}`;
    }
  };

  /** Day % + live price: use `ticker` (ingest listing) for realtime/EOD map keys, like the grid. */
  const getIntradayDisplay = (stock: {
    canonical_ticker?: string | null;
    ticker?: string | null;
    country_name?: string | null;
    country_name_display?: string | null;
    day_price_change_local_curr?: number | null;
    day_price_change_pct?: number | null;
    yfinance_close_price_change_pct?: number | null;
    yfinance_closing_price?: number | null;
    last_price_local_curr?: number | null;
    local_currency?: string | null;
  }) => {
    const feedSymbol = (stock.ticker || stock.canonical_ticker || '').trim();
    const shouldUseLiveForStock = shouldPollIntradayForInsights(
      stock.country_name_display || stock.country_name || 'Global'
    );
    const getDisplay = ({
      livePrice,
      liveChangePct,
      hasLiveIntraday,
    }: {
      livePrice?: number;
      liveChangePct?: number;
      hasLiveIntraday?: boolean;
    } = {}) => {
      const { displayChangePct, displayPrice } = resolveStockPriceDisplay({
        price: stock.last_price_local_curr,
        yfinanceClosingPrice: stock.yfinance_closing_price,
        dayPriceChangePct: stock.day_price_change_pct,
        yfinanceChangePct: stock.yfinance_close_price_change_pct,
        livePrice,
        liveChangePct,
        hasLiveIntraday,
      });

      return {
        changePct: displayChangePct,
        priceValue: displayPrice,
      };
    };

    if (!feedSymbol || !shouldUseLiveForStock) {
      return getDisplay();
    }

    const eodRecords = eodDataMap[feedSymbol];
    const intradayRecords = realtimeDataMap[feedSymbol];

    const {
      percentChange: calculatedChangePct,
      status: calcStatus,
      currentPrice,
    } = calculateIntradayChange(intradayRecords, eodRecords);

    if (calcStatus !== 'ok') {
      return getDisplay();
    }

    return getDisplay({
      livePrice: currentPrice,
      liveChangePct: calculatedChangePct,
      hasLiveIntraday: true,
    });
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
            : uniqueStocks.length > 0
            ? uniqueStocks.map((stock) => {
                const { changePct, priceValue } = getIntradayDisplay(stock);
                const priceDecimals = getPriceDisplayDecimals(priceValue);
                const percentDecimals = getPercentDisplayDecimals(priceValue);
                const displayTicker =
                  stock.canonical_ticker || stock.ticker || '';
                return (
                  <RecommendationCard
                    key={stock.stock_id}
                    ticker={displayTicker}
                    name={stock.company_name || ''}
                    price={formatPrice(
                      priceValue ?? undefined,
                      stock.local_currency || 'USD',
                      priceDecimals
                    )}
                    changePercent={changePct ?? 0}
                    percentDecimals={percentDecimals}
                    onClick={() => handleSelectTicker(displayTicker)}
                  />
                );
              })
            : (
              <Box sx={styles.emptyState}>
                <Typography sx={styles.emptyTitle}>
                  {searchQuery.trim()
                    ? 'No stocks found'
                    : 'No recommendations available'}
                </Typography>
                <Typography sx={styles.emptyDescription}>
                  {searchQuery.trim()
                    ? 'No matching stocks found in your portfolios or the default portfolio.'
                    : 'No stocks are available from your portfolios or the default portfolio for your assigned markets.'}
                </Typography>
              </Box>
            )}
        </Box>
      </Box>
    </Box>
  );
};

export default GlobalSearchOverlay;
