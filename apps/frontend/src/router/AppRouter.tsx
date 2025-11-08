import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router';

const LazyPortfolioPage = lazy(() =>
  import('../app/portfolio/PortfolioPage').then((module) => ({
    default: module.PortfolioPage,
  }))
);

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="*" element={<Navigate to="/portfolio" />} />
      <Route path="/" element={<LazyPortfolioPage />} />
    </Routes>
  );
};
