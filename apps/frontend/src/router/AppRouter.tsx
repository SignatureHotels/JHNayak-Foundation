import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import { Box, CircularProgress } from '@mui/material';
import { useAppRouterStyles } from './AppRouter.styles';

const PortfolioPage = lazy(() => import('../app/portfolio/PortfolioPage'));
const InsightsPage = lazy(() => import('../app/insights'));
const ResearchCopilotPage = lazy(
  () => import('../app/research-copilot/ResearchCopilotPage')
);
const EarningsPage = lazy(() => import('../app/earnings'));
const AnalyticsCopilot = lazy(() => import('../app/analytics-copilot'));
const TransriptsPage = lazy(() => import('../app/transripts'));
const ChartRoomListening = lazy(() => import('../app/chartroom-listening'));
const ValuationPage = lazy(() => import('../app/valuation/ValuationPage'));
const ReportsPage = lazy(() => import('../app/reports'));
const FundamentalsPage = lazy(() => import('../app/fundamentals'));
const NotFoundPage = lazy(() => import('../app/not-found/NotFoundPage'));

const LoadingFallback = () => {
  const styles = useAppRouterStyles();
  return (
    <Box sx={styles.loadingFallback}>
      <CircularProgress />
    </Box>
  );
};

export const AppRouter = () => {
  return (
    <Routes>
      {/* Root redirect to portfolio */}
      <Route index element={<Navigate to="/portfolio" replace />} />

      {/* All app routes with AppLayout (Navbar + NavigationTabs) */}
      <Route path="/" element={<AppLayout />}>
        <Route
          path="/portfolio"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <PortfolioPage />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <Navigate to="/stock-analysis/insights" replace />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/insights"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <InsightsPage />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/fundamentals"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <FundamentalsPage />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/chatroom-listening"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <ChartRoomListening />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/analytics-copilot"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <AnalyticsCopilot />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/valuation"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <ValuationPage />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/transcripts"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <TransriptsPage />
            </Suspense>
          }
        />
        <Route
          path="/stock-analysis/reports"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <ReportsPage />
            </Suspense>
          }
        />
        <Route
          path="/research-copilot"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <ResearchCopilotPage />
            </Suspense>
          }
        />
        <Route
          path="/earnings"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <EarningsPage />
            </Suspense>
          }
        />
      </Route>

      {/* 404 Not Found - Standalone (no Navbar/NavigationTabs) */}
      <Route
        path="*"
        element={
          <Suspense fallback={<LoadingFallback />}>
            <NotFoundPage />
          </Suspense>
        }
      />
    </Routes>
  );
};
