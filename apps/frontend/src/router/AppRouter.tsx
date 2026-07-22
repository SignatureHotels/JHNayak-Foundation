import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import { LoadingFallbackPage } from '../components';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';

const PortfolioPage = lazy(() => import('../app/portfolio/PortfolioPage'));
const InsightsPage = lazy(() => import('../app/insights'));
const NewsPage = lazy(() => import('../app/news'));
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
const TechnicalIndicatorPage = lazy(
  () => import('../app/technical-indicator')
);
const DigitalTwinPage = lazy(() => import('../app/company-digital-twin'));
const NotFoundPage = lazy(() => import('../app/not-found/NotFoundPage'));
const Login = lazy(() => import('../components/login/Login'));
const ProfileSettings = lazy(
  () => import('../components/profile-settings/ProfileSettings')
);

export const AppRouter = () => {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={
            <Suspense fallback={<LoadingFallbackPage />}>
              <Login />
            </Suspense>
          }
        />
      </Route>
      {/* Root redirect to portfolio */}
      <Route index element={<Navigate to="/portfolio" replace />} />

      {/* All app routes with AppLayout (Navbar + NavigationTabs) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AppLayout />}>
          {/* ... existing routes ... */}

          <Route
            path="/settings"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <ProfileSettings />
              </Suspense>
            }
          />

          <Route
            path="/portfolio"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <PortfolioPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <Navigate to="/stock-analysis/insights" replace />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/insights"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <InsightsPage />
              </Suspense>
            }
          />
          <Route
            path="/news"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <NewsPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/fundamentals"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <FundamentalsPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/technical-indicator"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <TechnicalIndicatorPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/digital-twin"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <DigitalTwinPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/chatroom-listening"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <ChartRoomListening />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/analytics-copilot"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <AnalyticsCopilot />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/valuation"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <ValuationPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/transcripts"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <TransriptsPage />
              </Suspense>
            }
          />
          <Route
            path="/stock-analysis/reports"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <ReportsPage />
              </Suspense>
            }
          />
          <Route
            path="/research-copilot"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <ResearchCopilotPage />
              </Suspense>
            }
          />
          <Route
            path="/earnings"
            element={
              <Suspense fallback={<LoadingFallbackPage />}>
                <EarningsPage />
              </Suspense>
            }
          />
        </Route>
      </Route>

      {/* 404 Not Found - Standalone (no Navbar/NavigationTabs) */}
      <Route
        path="*"
        element={
          <Suspense fallback={<LoadingFallbackPage />}>
            <NotFoundPage />
          </Suspense>
        }
      />
    </Routes>
  );
};
