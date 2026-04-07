import { lazy, Suspense, useMemo, useState } from 'react';
import { Box, Button, useTheme, ClickAwayListener } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { mdiArrowRight, mdiMagnify } from '@mdi/js';
import CommonContainer from '../common-container/CommonContainer';
import { useNavigationTabStyles } from './NavigationTab.styles';
import { LoadingFallbackComponents } from '../loading-fallback';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { SearchField } from '../search-field';
import { themeColors } from '../../theme/palette';
import GlobalSearchOverlay from '../global-search-overlay/GlobalSearchOverlay';
import MarketIndex from '../../app/transripts/components/market-index/MarketIndex';

// Lazy load conditionally rendered components
const UserRevenue = lazy(() => import('../user-revenue/UserRevenue'));

const routes = [
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/stock-analysis/insights', label: 'Stock Analysis' }, // Navigate directly to first tab
  { path: '/research-copilot', label: 'Portfolio Copilot' },
  // { path: '/earnings', label: 'Earnings' },
];

const NavigationTab = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const styles = useNavigationTabStyles();
  const [searchValue, setSearchValue] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const isResearchCopilot = location.pathname === '/research-copilot';

  // Fetch portfolio stocks to get stock with stock_id: 1
  const { data: profile } = useProfile();
  const { data: portfolioStocks } = usePortfolioStocksDetails(profile?.user_id || 0);

  // Get ticker for stock_id: 1 (default stock)
  const defaultStockTicker = useMemo(() => {
    if (
      !portfolioStocks ||
      !Array.isArray(portfolioStocks) ||
      portfolioStocks.length === 0
    ) {
      return null;
    }
    // Find stock with stock_id: 1, or fallback to first stock sorted by stock_id
    const stockWithId1 = portfolioStocks.find((stock) => stock.stock_id === 1);
    if (stockWithId1?.ticker) {
      return stockWithId1.ticker;
    }
    // If stock_id: 1 not found, sort by stock_id and get the first one
    const sortedStocks = [...portfolioStocks].sort(
      (a, b) => (a.stock_id ?? 0) - (b.stock_id ?? 0)
    );
    return sortedStocks[0]?.ticker || null;
  }, [portfolioStocks]);

  const handleStockAnalysisClick = () => {
    // If we have a default stock ticker, navigate with it
    if (defaultStockTicker) {
      navigate(
        `/stock-analysis/insights?ticker=${encodeURIComponent(
          defaultStockTicker
        )}`
      );
    } else {
      // Fallback to insights without ticker (will default to stockId=1)
      navigate('/stock-analysis/insights');
    }
  };

  const leftComponent = (
    <Box sx={styles.leftSection}>
      {routes.map((route) => {
        // For Stock Analysis, check if we're on any stock-analysis route
        const isActive =
          route.path === '/stock-analysis/insights'
            ? location.pathname.startsWith('/stock-analysis')
            : location.pathname === route.path;

        // Special handling for Stock Analysis button
        const handleClick =
          route.path === '/stock-analysis/insights'
            ? handleStockAnalysisClick
            : () => navigate(route.path);

        return (
          <Button
            key={route.path}
            onClick={handleClick}
            sx={{
              ...styles.tabButton,
              ...(isActive ? styles.activeTabButton : styles.inactiveTabButton),
            }}
          >
            {route.label}
          </Button>
        );
      })}
    </Box>
  );

  const isStockAnalysisPage = location.pathname.startsWith('/stock-analysis');
  const isEarningsPage = location.pathname === '/earnings';
  const isTranscriptsPage = location.pathname.includes('/transcripts');

  const rightComponent = (
    <Box sx={styles.rightSection}>
      {isTranscriptsPage && <MarketIndex />}
      {/* {isResearchCopilot && (
        <Suspense
          fallback={
            <LoadingFallbackComponents
              minHeight={theme.spacing(6)}
              size="small"
            />
          }
        >
          <UserRevenue />
        </Suspense>
      )} */}

      {!isStockAnalysisPage && !isEarningsPage && (
        <ClickAwayListener onClickAway={() => setIsSearchActive(false)}>
          <Box sx={styles.searchWrapper}>
            <SearchField
              placeholder="Search Stock"
              value={searchValue}
              onChange={setSearchValue}
              onFocus={() => setIsSearchActive(true)}
              leftIcon={mdiMagnify}
              rightIcon={mdiArrowRight}
              leftIconColor={themeColors.white}
              rightIconColor={themeColors.lightBlue}
            />
            {isSearchActive && (
              <GlobalSearchOverlay
                onClose={() => setIsSearchActive(false)}
                searchQuery={searchValue}
              />
            )}
          </Box>
        </ClickAwayListener>
      )}
    </Box>
  );

  return (
    <Box sx={styles.root}>
      <CommonContainer>
        <Box sx={styles.flexContainer}>
          {leftComponent}
          {rightComponent}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default NavigationTab;
