import { lazy, Suspense } from 'react';
import { Box, Button } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import CommonContainer from '../common-container/CommonContainer';
import { useNavigationTabStyles } from './NavigationTab.styles';
import { LoadingFallbackComponents } from '../loading-fallback';

// Lazy load conditionally rendered components
const StockAnalysisTabs = lazy(
  () => import('../stockanalysis-tabs/StockAnalysisTabs')
);
const UserRevenue = lazy(() => import('../user-revenue/UserRevenue'));

const routes = [
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/stock-analysis/insights', label: 'Stock Analysis' }, // Navigate directly to first tab
  { path: '/research-copilot', label: 'Research Copilot' },
  { path: '/earnings', label: 'Earnings' },
];

const NavigationTab = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const styles = useNavigationTabStyles();

  const isResearchCopilot = location.pathname === '/research-copilot';
  const isStockAnalysis = location.pathname.startsWith('/stock-analysis');

  // If on Stock Analysis page, show StockAnalysisTabs instead of main tabs
  if (isStockAnalysis) {
    return (
      <Box sx={styles.root}>
        <CommonContainer>
          <Suspense
            fallback={
              <LoadingFallbackComponents minHeight="48px" size="small" />
            }
          >
            <StockAnalysisTabs />
          </Suspense>
        </CommonContainer>
      </Box>
    );
  }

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

              return (
                <Button
                  key={route.path}
                  onClick={() => navigate(route.path)}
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
                <LoadingFallbackComponents minHeight="48px" size="small" />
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
