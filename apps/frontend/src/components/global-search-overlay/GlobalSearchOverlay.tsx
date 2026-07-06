import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router';
import Icon from '@mdi/react';
import { mdiTrendingUp } from '@mdi/js';
import { useGlobalSearchOverlayStyles } from './GlobalSearchOverlay.styles';
import { RecommendationCard } from './components/RecommendationCard';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { getUserDefaultPortfolioStocksDetails } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

import { useHistoricalPriceEod } from '../../api-hooks/insights/useHistoricalPriceEod';
import { useRealtimePrices } from '../../api-hooks/insights/useRealtimePrices';
import {
  getPercentDisplayDecimals,
  getPriceDisplayDecimals,
  resolveFmpSessionPrice,
  resolveStockPriceDisplay,
} from '../../utils';
import {
  shouldPollIntradayForStock,
  isStockMarketOpen,
  INTRADAY_GRID_REFETCH_MS,
  resolveFmpListingTicker,
} from '../../app/portfolio/utils/equityMarketSession';

const INITIAL_PRICE_BATCH_SIZE = 40;
const SEARCH_PRICE_BATCH_SIZE = 80;

interface GlobalSearchOverlayProps {
  onClose: () => void;
  searchQuery?: string;
}

interface OverlayStock {
  stock_id?: number | null;
  canonical_ticker?: string | null;
  ticker?: string | null;
  company_name?: string | null;
  country_name?: string | null;
  country_name_display?: string | null;
  day_price_change_local_curr?: number | null;
  day_price_change_pct?: number | null;
  yfinance_close_price_change_pct?: number | null;
  yfinance_closing_price?: number | null;
  last_price_local_curr?: number | null;
  local_currency?: string | null;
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
  const stockDetails: OverlayStock[] = portfolioStocksResponse?.data || [];

  const isLoading = isPortfolioStocksLoading;
  const [priceBatchCount, setPriceBatchCount] = useState(
    searchQuery.trim() ? SEARCH_PRICE_BATCH_SIZE : INITIAL_PRICE_BATCH_SIZE
  );

  useEffect(() => {
    setPriceBatchCount(
      searchQuery.trim() ? SEARCH_PRICE_BATCH_SIZE : INITIAL_PRICE_BATCH_SIZE
    );
  }, [searchQuery]);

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

  const priceEligibleStocks = useMemo(
    () => uniqueStocks.slice(0, priceBatchCount),
    [priceBatchCount, uniqueStocks]
  );

  /** Listing symbols for FMP (ingest `ticker` only — not `canonical_ticker`). */
  const priceTickers = useMemo(() => {
    return priceEligibleStocks
      .map((s) => resolveFmpListingTicker(s))
      .filter(Boolean);
  }, [priceEligibleStocks]);

  const priceTickerSet = useMemo(() => new Set(priceTickers), [priceTickers]);

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    if (priceTickers.length === 0) return false;
    return priceEligibleStocks.some((stock) => {
      const sym = resolveFmpListingTicker(stock);
      if (!sym || !priceTickerSet.has(sym)) return false;
      return shouldPollIntradayForStock({
        ticker: sym,
        countryNameDisplay: stock.country_name_display,
        countryName: stock.country_name,
      });
    });
  }, [sessionClock, priceEligibleStocks, priceTickers, priceTickerSet]);

  // Fetch EOD data for consistency
  const { data: eodDataMap = {} } = useHistoricalPriceEod(
    priceTickers,
    7,
    priceTickers.length > 0
  );

  // Realtime: hydrate visible batch only when at least one major session is open.
  const { data: realtimeDataMap = {} } = useRealtimePrices(
    priceTickers,
    priceTickers.length > 0 && pollIntraday,
    {
      refetchInterval: pollIntraday ? INTRADAY_GRID_REFETCH_MS : false,
      refetchIntervalInBackground: false,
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

  const handleOverlayScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;

    if (distanceFromBottom < 320 && priceBatchCount < uniqueStocks.length) {
      setPriceBatchCount((count) =>
        Math.min(count + INITIAL_PRICE_BATCH_SIZE, uniqueStocks.length)
      );
    }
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

  /** Day % + live price: ingest listing `ticker` for FMP map keys (not canonical). */
  const getIntradayDisplay = (stock: OverlayStock) => {
    const feedSymbol = resolveFmpListingTicker(stock);
    const canUseHydratedPrices = priceTickerSet.has(feedSymbol);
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

    if (!feedSymbol || !canUseHydratedPrices) {
      return getDisplay();
    }

    const eodRecords = eodDataMap[feedSymbol];
    const isMarketOpen = isStockMarketOpen({
      ticker: feedSymbol,
      countryNameDisplay: stock.country_name_display,
      countryName: stock.country_name,
    });
    const intradayRecords = isMarketOpen
      ? realtimeDataMap[feedSymbol]
      : undefined;
    const fmpSession = resolveFmpSessionPrice(
      intradayRecords,
      eodRecords,
      isMarketOpen
    );

    if (fmpSession.status !== 'ok' || fmpSession.source === 'none') {
      return getDisplay();
    }

    return getDisplay({
      livePrice: fmpSession.currentPrice,
      liveChangePct: fmpSession.percentChange,
      hasLiveIntraday: true,
    });
  };

  return (
    <Box sx={styles.overlayContainer} onScroll={handleOverlayScroll}>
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
