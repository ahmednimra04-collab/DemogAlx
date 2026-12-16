import { lazy, Suspense } from 'react';
import { Outlet, Navigate, useRoutes } from 'react-router-dom';

import { useScrollToTop } from 'src/hooks/use-scroll-to-top';

import { GuestOnly, RequireAuth } from 'src/auth';
import DashboardLayout from 'src/layouts/dashboard';

import PageLoader from 'src/components/page-loader';

// ----------------------------------------------------------------------

export const IndexPage = lazy(() => import('src/pages/app'));
export const LoginPage = lazy(() => import('src/pages/login'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));

export default function Router() {
  useScrollToTop();

  const routes = useRoutes([
    {
      element: (
        <RequireAuth>
          <DashboardLayout>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </DashboardLayout>
        </RequireAuth>
      ),
      children: [{ element: <IndexPage />, index: true }],
    },
    {
      path: 'login',
      element: (
        <GuestOnly>
          <Suspense fallback={<PageLoader />}>
            <LoginPage />
          </Suspense>
        </GuestOnly>
      ),
    },
    {
      path: '404',
      element: (
        <Suspense fallback={<PageLoader />}>
          <Page404 />
        </Suspense>
      ),
    },
    {
      path: '*',
      element: <Navigate to="/404" replace />,
    },
  ]);

  return <Suspense fallback={<PageLoader />}>{routes}</Suspense>;
}
