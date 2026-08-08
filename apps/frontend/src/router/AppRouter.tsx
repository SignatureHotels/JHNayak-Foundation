import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Routes, Route } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import {
  DashboardIndexRedirect,
  DashboardLayout,
} from '../layouts/DashboardLayout';
import { LoadingFallbackPage } from '../components';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';

const NotFoundPage = lazy(() => import('../app/not-found/NotFoundPage'));
const HomePage = lazy(() => import('../app/home'));
const AboutPage = lazy(() => import('../app/about'));
const ProgramsPage = lazy(() => import('../app/programs'));
const ImpactPage = lazy(() => import('../app/impact'));
const StoriesPage = lazy(() => import('../app/stories'));
const ContactPage = lazy(() => import('../app/contact'));
const GetInvolvedPage = lazy(() => import('../app/get-involved'));
const DonationPage = lazy(() => import('../app/get-involved/DonationPage'));
const FundraiserPage = lazy(() => import('../app/get-involved/FundraiserPage'));
const VolunteerPage = lazy(() => import('../app/get-involved/VolunteerPage'));
const PageEditorPage = lazy(() => import('../app/dashboard/pages'));
const Login = lazy(() => import('../components/login/Login'));

const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<LoadingFallbackPage />}>{element}</Suspense>
);

export const AppRouter = () => {
  return (
    <Routes>
      {/* Auth pages: guests only; signed-in users go to dashboard CMS */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={withSuspense(<Login />)} />
      </Route>

      {/* Public foundation site — no login required */}
      <Route element={<AppLayout />}>
        <Route index element={withSuspense(<HomePage />)} />
        <Route path="about" element={withSuspense(<AboutPage />)} />
        <Route path="programs" element={withSuspense(<ProgramsPage />)} />
        <Route path="impact" element={withSuspense(<ImpactPage />)} />
        <Route path="stories" element={withSuspense(<StoriesPage />)} />
        <Route path="contact" element={withSuspense(<ContactPage />)} />
        <Route
          path="get-involved"
          element={withSuspense(<GetInvolvedPage />)}
        />
        <Route
          path="get-involved/donate"
          element={withSuspense(<DonationPage />)}
        />
        <Route
          path="get-involved/volunteer"
          element={withSuspense(<VolunteerPage />)}
        />
        <Route
          path="get-involved/fundraiser"
          element={withSuspense(<FundraiserPage />)}
        />
      </Route>

      {/* Internal team CMS — requires login */}
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardIndexRedirect />} />
          <Route
            path="pages/:slug"
            element={withSuspense(<PageEditorPage />)}
          />
          <Route
            path="*"
            element={<Navigate to="/dashboard/pages/home" replace />}
          />
        </Route>
      </Route>

      <Route path="*" element={withSuspense(<NotFoundPage />)} />
    </Routes>
  );
};
