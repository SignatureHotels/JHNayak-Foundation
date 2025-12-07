import { lazy, Suspense, useMemo } from 'react';
import { Box, Button, useTheme } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import CommonContainer from '../common-container/CommonContainer';
import { useNavigationTabStyles } from './NavigationTab.styles';
import { LoadingFallbackComponents } from '../loading-fallback';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';

// Lazy load conditionally rendered components
const UserRevenue = lazy(() => import('../user-revenue/UserRevenue'));

const routes = [
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/stock-analysis/insights', label: 'Stock Analysis' }, // Navigate directly to first tab
  { path: '/research-copilot', label: 'Research Copilot' },
  { path: '/earnings', label: 'Earnings' },
];

const NavigationTab = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const styles = useNavigationTabStyles();

  const isResearchCopilot = location.pathname === '/research-copilot';

  // Fetch portfolio stocks to get first stock ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);

  // Get first stock ticker for Stock Analysis navigation
  const firstStockTicker = useMemo(() => {
    if (!portfolioStocks || portfolioStocks.length === 0) {
      return null;
    }
    return portfolioStocks[0]?.ticker || null;
  }, [portfolioStocks]);

  const handleStockAnalysisClick = () => {
    // If we have a first stock ticker, navigate with it
    if (firstStockTicker) {
      navigate(
        `/stock-analysis/insights?ticker=${encodeURIComponent(
          firstStockTicker
        )}`
      );
    } else {
      // Fallback to insights without ticker (will default to stockId=1)
      navigate('/stock-analysis/insights');
    }
  };

  return (
    <Box sx={styles.root}>
      <CommonContainer>
        <Box sx={styles.flexContainer}>
          <Box sx={styles.container}>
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
                    ...(isActive
                      ? styles.activeTabButton
                      : styles.inactiveTabButton),
                  }}
                >
                  {route.label}
                </Button>
              );
            })}
          </Box>
          {isResearchCopilot && (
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
          )}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default NavigationTab;
