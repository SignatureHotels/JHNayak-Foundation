import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';

const LazyPortfolioPage = lazy(() => import('../app/portfolio/PortfolioPage'));
const LazyResearchCopilotPage = lazy(() => import('../app/research-copilot/ResearchCopilotPage'));
const LazyStockAnalysisPage = lazy(() => import('../app/stock-analysis/StockAnalysisPage'));
const LazyEarningsPage = lazy(() => import('../app/earnings/EarningsPage'));

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to="/portfolio" replace />} />
        <Route path="/portfolio" element={<LazyPortfolioPage />} />
        <Route path="/stock-analysis" element={<LazyStockAnalysisPage />} />
        <Route path="/research-copilot" element={<LazyResearchCopilotPage />} />
        <Route path="/earnings" element={<LazyEarningsPage />} />
      </Route>
    </Routes>
  );
};
