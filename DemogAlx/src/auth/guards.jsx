import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';

import PageLoader from 'src/components/page-loader';

import { useAuth } from './auth-context';

// ----------------------------------------------------------------------

function buildRedirectTarget(from) {
  if (!from?.pathname) {
    return '/';
  }

  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
}

export function RequireAuth({ children }) {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function GuestOnly({ children }) {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to={buildRedirectTarget(location.state?.from)} replace />;
  }

  return children;
}

RequireAuth.propTypes = {
  children: PropTypes.node,
};

GuestOnly.propTypes = {
  children: PropTypes.node,
};
