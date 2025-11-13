import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';

const LazyPortfolioPage = lazy(() => import('../app/portfolio/PortfolioPage'));

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to="/portfolio" replace />} />
        <Route path="/portfolio" element={<LazyPortfolioPage />} />
      </Route>
    </Routes>
  );
};
