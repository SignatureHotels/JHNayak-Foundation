import { useMemo } from 'react';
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
import { calculateIntradayChange } from '../../utils';

interface GlobalSearchOverlayProps {
    onClose: () => void;
    searchQuery?: string;
}

const GlobalSearchOverlay: React.FC<GlobalSearchOverlayProps> = ({ onClose, searchQuery = '' }) => {
    const styles = useGlobalSearchOverlayStyles();
    const navigate = useNavigate();
    const location = useLocation();

    // Fetch stocks that are present in the user's portfolios (Watchlist/Global view source)
    const { data: profile } = useProfile();
    const { data: stockDetails = [], isLoading: isWatchlistLoading } = useGlobalWatchlist(profile?.user_id || 0);
    const { data: userMarketsResponse, isLoading: isMarketsLoading } = useUserMarkets(profile?.user_id || 0);

    const isLoading = isWatchlistLoading || isMarketsLoading;

    const uniqueStocks = useMemo(() => {
        if (!stockDetails) return [];

        const userMarkets = userMarketsResponse?.markets || [];

        // If data is still loading or undefined, we don't have enough info to grant access.
        // However, if it's explicitly an empty array from a SUCCESSFUL response, 
        // it means no restrictions were assigned (Default to Global).
        // Match PortfolioPage logic: if 'Global' is assigned or no restrictions are present, grant full access.
        const hasFullAccess = userMarkets.includes('Global') || userMarkets.length === 0;

        const seen = new Set();
        let filtered = stockDetails.filter(stock => {
            const ticker = stock.ticker;
            const country = stock.country_name;

            // Check uniqueness
            if (!ticker || seen.has(ticker)) return false;

            // Check market authorization
            // If hasFullAccess is true, everything is allowed.
            // Otherwise, country must be present and included in userMarkets.
            const isAuthorized = hasFullAccess || (!!country && userMarkets.includes(country));
            if (!isAuthorized) return false;

            seen.add(ticker);
            return true;
        });

        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            filtered = filtered.filter(stock =>
                (stock.ticker?.toLowerCase().includes(lowerQuery)) ||
                (stock.company_name?.toLowerCase().includes(lowerQuery))
            );
        }

        const sorted = filtered.sort((a, b) => (a.stock_id || 0) - (b.stock_id || 0));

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

    // Extract unique tickers for EOD data fetching
    const allTickers = useMemo(() => {
        return uniqueStocks.map(s => s.ticker || '').filter(Boolean);
    }, [uniqueStocks]);

    // Fetch EOD data for consistency
    const { data: eodDataMap = {} } = useHistoricalPriceEod(
        allTickers,
        7,
        allTickers.length > 0
    );

    // Fetch realtime prices for accuracy
    const { data: realtimeDataMap = {} } = useRealtimePrices(
        allTickers,
        allTickers.length > 0
    );

    const handleSelectTicker = (ticker: string) => {
        const isStockAnalysis = location.pathname.startsWith('/stock-analysis');
        const targetPath = isStockAnalysis ? location.pathname : '/stock-analysis/insights';
        navigate(`${targetPath}?ticker=${encodeURIComponent(ticker)}`);
        onClose();
    };

    const formatPrice = (price: number | undefined, currency: string = 'USD') => {
        if (price === undefined || price === null) return '-';
        try {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency,
            }).format(price);
        } catch (e) {
            // Fallback if currency code is invalid
            return `${currency} ${price.toFixed(2)}`;
        }
    };

    const getDisplayChangePercent = (stock: any) => {
        const ticker = stock.ticker;
        if (!ticker) return stock.day_price_change_pct || 0;

        const eodRecords = eodDataMap[ticker];
        const intradayRecords = realtimeDataMap[ticker];

        const {
            percentChange: calculatedChangePct,
            status: calcStatus
        } = calculateIntradayChange(intradayRecords, eodRecords);

        if (calcStatus !== 'ok') {
            return stock.day_price_change_pct || 0;
        }

        return calculatedChangePct;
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
                    {isLoading ? (
                        // Loading Skeletons
                        Array.from(new Array(3)).map((_, index) => (
                            <Skeleton
                                key={index}
                                variant="rectangular"
                                height={100}
                                sx={{ borderRadius: 2, bgcolor: 'grey.800' }}
                            />
                        ))
                    ) : (
                        uniqueStocks.map((stock) => (
                            <RecommendationCard
                                key={stock.stock_id}
                                ticker={stock.ticker || ''}
                                name={stock.company_name || ''}
                                price={formatPrice(stock.last_price_local_curr, stock.local_currency || 'USD')}
                                changePercent={getDisplayChangePercent(stock)}
                                onClick={() => handleSelectTicker(stock.ticker || '')}
                            />
                        ))
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default GlobalSearchOverlay;
