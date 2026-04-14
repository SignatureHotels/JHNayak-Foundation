import { lazy, Suspense, useMemo, useState } from 'react';
import { Box, Button, useTheme, ClickAwayListener } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { mdiArrowRight, mdiMagnify } from '@mdi/js';
import CommonContainer from '../common-container/CommonContainer';
import { useNavigationTabStyles } from './NavigationTab.styles';
import { LoadingFallbackComponents } from '../loading-fallback';
import { usePortfolioStocksDetails, useUserStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { SearchField } from '../search-field';
import { themeColors } from '../../theme/palette';
import GlobalSearchOverlay from '../global-search-overlay/GlobalSearchOverlay';
import MarketIndex from '../../app/transripts/components/market-index/MarketIndex';
import { useNavigationSync } from '../../context/NavigationSyncContext';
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
  const { activeTicker } = useNavigationSync();

  const isResearchCopilot = location.pathname === '/research-copilot';

  // Fetch "Global" stocks to provide a sensible fallback destination 
  // when no specific contextual stock is active
  const { data: globalStocksQuery } = useUserStocksDetails('Global');
  const globalStocks = useMemo(() => {
    return (globalStocksQuery?.pages as any[])?.flatMap((page) => page.data) || [];
  }, [globalStocksQuery]);

  // Determine a default ticker for "Stock Analysis" tab when outside Portfolio page
  const defaultStockTicker = useMemo(() => {
    if (!globalStocks || globalStocks.length === 0) {
      return null;
    }
    // Try to find a primary stock (ID: 1) first, otherwise take the first available
    const stockWithId1 = globalStocks.find((stock) => stock.stock_id === 1);
    return stockWithId1?.ticker || globalStocks[0]?.ticker || null;
  }, [globalStocks]);

  const handleStockAnalysisClick = () => {
    // 1. If we have a synchronized ticker from context (v.g. from Portfolio Page), use it
    if (activeTicker) {
      navigate(
        `/stock-analysis/insights?ticker=${encodeURIComponent(activeTicker)}`
      );
      return;
    }

    // 2. Fallback to default stock ticker logic
    if (defaultStockTicker) {
      navigate(
        `/stock-analysis/insights?ticker=${encodeURIComponent(
          defaultStockTicker
        )}`
      );
    } else {
      // 3. Absolute fallback to insights without ticker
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
