This file is a merged representation of a subset of the codebase, containing specifically included files and files not matching ignore patterns, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Only files matching these patterns are included: **/*.py, DemogAlx/src/**/*.{js,jsx,ts,tsx,css,json,html}, DemogAlx/*.{js,ts,json,html,config.js,config.ts}
- Files matching these patterns are excluded: .venv311/**, **/node_modules/**, **/dist/**, **/__pycache__/**, **/.vite/**, DemogAlx/public/**, **/*.dist-info/**, **/*.pyc
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
age_gen_detect/
  backapi.py
  db.py
  p1.py
  seed_users.py
DemogAlx/
  src/
    auth/
      auth-context.jsx
      guards.jsx
      index.js
    components/
      chart/
        chart.js
        index.js
        use-chart.js
      error-boundary/
        error-boundary.jsx
        index.js
      iconify/
        iconify.jsx
        index.js
        tabler-icons.json
      logo/
        index.js
        logo.jsx
      page-loader/
        index.js
        page-loader.jsx
    hooks/
      use-polling.js
      use-responsive.js
      use-scroll-to-top.js
    layouts/
      dashboard/
        common/
          account-popover.jsx
        config-layout.js
        header.jsx
        index.jsx
        main.jsx
        nav-links.js
        nav.jsx
    pages/
      app.jsx
      login.jsx
      page-not-found.jsx
    routes/
      components/
        index.js
        router-link.jsx
      hooks/
        index.js
        use-pathname.js
        use-router.js
      sections.jsx
    sections/
      error/
        index.js
        not-found-view.jsx
      login/
        index.js
        login-view.jsx
      overview/
        view/
          app-view.jsx
          index.js
        AgeGroupVisits.jsx
        Cards.jsx
        GenderSplit.jsx
        PdfReport.jsx
    theme/
      custom-shadows.js
      index.jsx
      overrides.js
      palette.js
      shadows.js
      typography.js
    utils/
      format-number.js
    apiService.js
    app.css
    app.jsx
    main.jsx
  index.html
  jsconfig.json
  package.json
  vercel.json
  vite.config.js
setup_project.py
```

# Files

## File: age_gen_detect/db.py
```python
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

# ----------------------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / 'predictions.db'


def get_db_path():
    """Resolve the SQLite path from the environment or next to this script."""
    configured_path = os.environ.get('DEMOGALX_DB_PATH')
    if configured_path:
        return Path(configured_path).expanduser().resolve()
    return DEFAULT_DB_PATH


def get_db_connection():
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(db_path, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute('PRAGMA journal_mode=WAL')
    connection.execute('PRAGMA busy_timeout=5000')
    return connection


@contextmanager
def db_connection():
    """Yield a connection and always close it, even when a query fails."""
    connection = get_db_connection()
    try:
        yield connection
    finally:
        connection.close()


def init_db():
    """Create the tables needed by the API and detector, migrating older DBs."""
    with db_connection() as connection:
        connection.execute(
            '''
            CREATE TABLE IF NOT EXISTS predictions (
                gender TEXT NOT NULL,
                age INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            '''
        )

        prediction_columns = {
            row['name'] for row in connection.execute('PRAGMA table_info(predictions)').fetchall()
        }

        if 'created_at' not in prediction_columns:
            # SQLite cannot add a column with a non-constant default, so add it
            # as nullable and backfill existing rows once.
            connection.execute('ALTER TABLE predictions ADD COLUMN created_at TEXT')
            connection.execute(
                "UPDATE predictions SET created_at = datetime('now') WHERE created_at IS NULL"
            )

        connection.execute(
            'CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions (created_at)'
        )

        connection.execute(
            '''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL COLLATE NOCASE UNIQUE,
                display_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            '''
        )
        connection.commit()
```

## File: age_gen_detect/seed_users.py
```python
"""
Seed the DemogAlx admin account.

Usage:
    python seed_users.py

Credentials default to the demo account and can be overridden with:
    DEMOGALX_ADMIN_EMAIL, DEMOGALX_ADMIN_PASSWORD, DEMOGALX_ADMIN_NAME
"""

import os
import re

from werkzeug.security import generate_password_hash

from db import db_connection, init_db

# ----------------------------------------------------------------------

DEFAULT_ADMIN_EMAIL = 'admin@demogalx.local'
DEFAULT_ADMIN_PASSWORD = 'DemogAlx#2026'
DEFAULT_ADMIN_NAME = 'Admin'

EMAIL_PATTERN = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


def seed_user(email, password, display_name):
    normalized_email = (email or '').strip().lower()
    normalized_name = (display_name or '').strip() or DEFAULT_ADMIN_NAME

    if not EMAIL_PATTERN.match(normalized_email):
        raise ValueError('DEMOGALX_ADMIN_EMAIL must be a valid email address')
    if not password:
        raise ValueError('DEMOGALX_ADMIN_PASSWORD must not be empty')

    password_hash = generate_password_hash(password)
    init_db()

    with db_connection() as connection:
        connection.execute(
            '''
            INSERT INTO users (email, display_name, password_hash)
            VALUES (?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET
                display_name = excluded.display_name,
                password_hash = excluded.password_hash
            ''',
            (normalized_email, normalized_name, password_hash),
        )
        connection.commit()

    return normalized_email, normalized_name


def main():
    email = os.environ.get('DEMOGALX_ADMIN_EMAIL', DEFAULT_ADMIN_EMAIL)
    password = os.environ.get('DEMOGALX_ADMIN_PASSWORD', DEFAULT_ADMIN_PASSWORD)
    display_name = os.environ.get('DEMOGALX_ADMIN_NAME', DEFAULT_ADMIN_NAME)

    normalized_email, normalized_name = seed_user(email, password, display_name)
    print(f'Seeded DemogAlx user: {normalized_email} ({normalized_name})')

    if password == DEFAULT_ADMIN_PASSWORD:
        print('Using the default demo password. Set DEMOGALX_ADMIN_PASSWORD to change it.')


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        raise SystemExit(f'Could not seed user: {error}') from error
```

## File: DemogAlx/src/auth/auth-context.jsx
```javascript
import PropTypes from 'prop-types';
import { useMemo, useState, useEffect, useContext, useCallback, createContext } from 'react';

import { api, setUnauthorizedHandler } from 'src/apiService';

// ----------------------------------------------------------------------

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setUnauthorizedHandler(() => setUser(null));

    const restoreSession = async () => {
      try {
        const { data } = await api.get('/auth/me', { signal: controller.signal });
        if (!controller.signal.aborted) {
          setUser(data?.user ?? null);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialized(true);
        }
      }
    };

    restoreSession();

    return () => {
      controller.abort();
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const nextUser = data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // The session may already have expired; clear local auth either way.
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitialized,
      isLoading: !isInitialized,
      login,
      logout,
    }),
    [user, isInitialized, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node,
};

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }

  return context;
}
```

## File: DemogAlx/src/auth/guards.jsx
```javascript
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
```

## File: DemogAlx/src/auth/index.js
```javascript
export { GuestOnly, RequireAuth } from './guards';
export { useAuth, AuthContext, AuthProvider } from './auth-context';
```

## File: DemogAlx/src/components/chart/chart.js
```javascript
import { memo } from 'react';
import ApexChart from 'react-apexcharts';

import { alpha, styled } from '@mui/material/styles';

// ----------------------------------------------------------------------

const Chart = styled(ApexChart)(({ theme }) => ({
  '& .apexcharts-canvas': {
    // Tooltip
    '& .apexcharts-tooltip': {
      color: theme.palette.text.primary,
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: theme.customShadows.dropdown,
      borderRadius: 10,
      '&.apexcharts-theme-light': {
        borderColor: theme.palette.divider,
        backgroundColor: theme.palette.background.paper,
      },
    },
    '& .apexcharts-xaxistooltip': {
      backgroundColor: theme.palette.background.paper,
      borderColor: theme.palette.divider,
      color: theme.palette.text.primary,
      boxShadow: theme.customShadows.dropdown,
      borderRadius: 10,
      '&:before': {
        borderBottomColor: theme.palette.divider,
      },
      '&:after': {
        borderBottomColor: theme.palette.background.paper,
      },
    },
    '& .apexcharts-tooltip-title': {
      fontWeight: theme.typography.fontWeightSemiBold,
      backgroundColor: theme.palette.grey[100],
      borderBottom: `1px solid ${theme.palette.divider}`,
      color: theme.palette.text.secondary,
    },

    // LEGEND
    '& .apexcharts-legend': {
      padding: 0,
    },
    '& .apexcharts-legend-series': {
      display: 'inline-flex !important',
      alignItems: 'center',
    },
    '& .apexcharts-legend-marker': {
      marginRight: 8,
    },
    '& .apexcharts-legend-text': {
      lineHeight: '18px',
      textTransform: 'capitalize',
    },
    '& .apexcharts-text': {
      fill: theme.palette.text.secondary,
    },
    '& .apexcharts-yaxis-label, & .apexcharts-xaxis-label': {
      fill: alpha(theme.palette.text.secondary, 0.9),
    },
  },
}));

export default memo(Chart);
```

## File: DemogAlx/src/components/chart/index.js
```javascript
// ----------------------------------------------------------------------

export { default } from './chart';

export { default as useChart } from './use-chart';
```

## File: DemogAlx/src/components/error-boundary/error-boundary.jsx
```javascript
import { Component } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled UI error:', error, errorInfo);
  }

  render() {
    const { children } = this.props;
    const { hasError } = this.state;

    if (!hasError) {
      return children;
    }

    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          px: 3,
          py: 8,
        }}
      >
        <Box
          sx={{
            width: 1,
            maxWidth: 520,
            textAlign: 'center',
            p: { xs: 4, md: 6 },
            borderRadius: '28px',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            boxShadow: '0 36px 80px -40px rgba(84, 40, 216, 0.55)',
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              mx: 'auto',
              mb: 2.5,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              color: '#FFFFFF',
              background: 'linear-gradient(135deg, #5428D8 0%, #E34D97 100%)',
              boxShadow: '0 14px 26px -12px rgba(84, 40, 216, 0.85)',
            }}
          >
            <Iconify icon="tabler:alert-triangle" width={26} />
          </Box>

          <Typography variant="h4">Something went wrong</Typography>

          <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
            An unexpected error interrupted the dashboard. Reload the page to try again.
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={() => window.location.reload()}
            startIcon={<Iconify icon="tabler:refresh" width={18} />}
            sx={{ mt: 4 }}
          >
            Reload dashboard
          </Button>
        </Box>
      </Box>
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node,
};
```

## File: DemogAlx/src/components/error-boundary/index.js
```javascript
export { default } from './error-boundary';
```

## File: DemogAlx/src/components/iconify/index.js
```javascript
export { default } from './iconify';
```

## File: DemogAlx/src/components/iconify/tabler-icons.json
```json
{"prefix":"tabler","lastModified":1797406812,"aliases":{},"width":24,"height":24,"icons":{"alert-triangle":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M12 9v4m-1.637-9.409L2.257 17.125a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636-2.87L13.637 3.59a1.914 1.914 0 0 0-3.274 0M12 16h.01\"/>"},"calendar":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm12-4v4M8 3v4m-4 4h16\"/>"},"chart-bar":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M3 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm12-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM4 20h14\"/>"},"chevron-down":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"m6 9l6 6l6-6\"/>"},"download":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12\"/>"},"eye":{"body":"<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0-4 0\"/><path d=\"M21 12q-3.6 6-9 6t-9-6q3.6-6 9-6t9 6\"/></g>"},"eye-off":{"body":"<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M10.585 10.587a2 2 0 0 0 2.829 2.828\"/><path d=\"M16.681 16.673A8.7 8.7 0 0 1 12 18q-5.4 0-9-6q1.908-3.18 4.32-4.674m2.86-1.146A9 9 0 0 1 12 6q5.4 0 9 6q-1 1.665-2.138 2.87M3 3l18 18\"/></g>"},"file-text":{"body":"<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2M9 9h1m-1 4h6m-6 4h6\"/></g>"},"gender-female":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M7 9a5 5 0 1 0 10 0A5 5 0 1 0 7 9m5 5v7m-3-3h6\"/>"},"gender-male":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M5 14a5 5 0 1 0 10 0a5 5 0 1 0-10 0m14-9l-5.4 5.4M19 5h-5m5 0v5\"/>"},"home":{"body":"<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M5 12H3l9-9l9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7\"/><path d=\"M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6\"/></g>"},"layout-dashboard":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M5 4h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m0 12h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1m10-4h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1m0-8h4a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1\"/>"},"logout":{"body":"<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M14 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2\"/><path d=\"M9 12h12l-3-3m0 6l3-3\"/></g>"},"menu-2":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M4 6h16M4 12h16M4 18h16\"/>"},"refresh":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4m-4 4a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\"/>"},"users":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-17.87a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85\"/>"},"video":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"m15 10l4.553-2.276A1 1 0 0 1 21 8.618v6.764a1 1 0 0 1-1.447.894L15 14zM3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>"},"x":{"body":"<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M18 6L6 18M6 6l12 12\"/>"}}}
```

## File: DemogAlx/src/components/logo/index.js
```javascript
export { default } from './logo';
```

## File: DemogAlx/src/components/page-loader/index.js
```javascript
export { default } from './page-loader';
```

## File: DemogAlx/src/components/page-loader/page-loader.jsx
```javascript
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

// ----------------------------------------------------------------------

export default function PageLoader() {
  return (
    <Box
      role="status"
      aria-label="Loading"
      sx={{
        minHeight: '100vh',
        width: 1,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <CircularProgress
        size={38}
        thickness={4.5}
        sx={{
          color: 'primary.main',
          '& .MuiCircularProgress-circle': {
            strokeLinecap: 'round',
          },
        }}
      />
    </Box>
  );
}
```

## File: DemogAlx/src/hooks/use-polling.js
```javascript
import { useRef, useState, useEffect, useCallback } from 'react';

// ----------------------------------------------------------------------

function isAbortError(error) {
  return (
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError' ||
    error?.code === 'ERR_CANCELED'
  );
}

function updateIfChanged(previous, next) {
  return Object.is(previous, next) ? previous : next;
}

/**
 * Poll an async fetcher with chained timeouts, request cancellation and a stale-data signal.
 * Fetchers receive an AbortSignal and should resolve with JSON-serialisable data.
 */
export default function usePolling(fetcher, { intervalMs = 5000, enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled);

  const dataRef = useRef(null);
  const lastSerializedRef = useRef(null);
  const runRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setIsLoading((previous) => updateIfChanged(previous, false));
      return undefined;
    }

    let cancelled = false;
    let timerId = null;
    let activeController = null;

    const clearTimer = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    let run;

    const schedule = () => {
      clearTimer();
      if (!cancelled) {
        timerId = setTimeout(() => {
          run();
        }, intervalMs);
      }
    };

    run = async () => {
      clearTimer();

      if (cancelled) {
        return;
      }

      // Do not poll background tabs; visibilitychange will resume immediately.
      if (document.hidden) {
        schedule();
        return;
      }

      if (activeController) {
        activeController.abort();
      }

      const controller = new AbortController();
      activeController = controller;

      try {
        const result = (await fetcher({ signal: controller.signal })) ?? {};

        if (cancelled || controller.signal.aborted) {
          return;
        }

        const serialized = JSON.stringify(result);
        if (serialized !== lastSerializedRef.current) {
          lastSerializedRef.current = serialized;
          dataRef.current = result;
          setData(result);
        }

        setError((previous) => updateIfChanged(previous, null));
        setIsStale((previous) => updateIfChanged(previous, false));
        setIsLoading((previous) => updateIfChanged(previous, false));
      } catch (requestError) {
        if (cancelled || controller.signal.aborted || isAbortError(requestError)) {
          return;
        }

        const message = requestError?.message || 'Unable to load the latest data';
        setError((previous) => updateIfChanged(previous, message));

        if (dataRef.current !== null) {
          setIsStale((previous) => updateIfChanged(previous, true));
        }

        setIsLoading((previous) => updateIfChanged(previous, false));
      } finally {
        if (activeController === controller) {
          activeController = null;
          if (!cancelled) {
            schedule();
          }
        }
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !cancelled) {
        clearTimer();
        run();
      }
    };

    runRef.current = run;
    document.addEventListener('visibilitychange', handleVisibilityChange);
    run();

    return () => {
      cancelled = true;
      clearTimer();
      if (activeController) {
        activeController.abort();
      }
      if (runRef.current === run) {
        runRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, fetcher, intervalMs]);

  const refresh = useCallback(() => {
    runRef.current?.();
  }, []);

  return { data, error, isStale, isLoading, refresh };
}
```

## File: DemogAlx/src/hooks/use-scroll-to-top.js
```javascript
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// ----------------------------------------------------------------------

export function useScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
```

## File: DemogAlx/src/layouts/dashboard/config-layout.js
```javascript
// ----------------------------------------------------------------------

export const HEADER = {
  H_MOBILE: 64,
  H_DESKTOP: 76,
};

export const CONTENT = {
  MAX_WIDTH: 1240,
  PX_MOBILE: 20,
  PX_DESKTOP: 32,
};
```

## File: DemogAlx/src/layouts/dashboard/index.jsx
```javascript
import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import Nav from './nav';
import Main from './main';
import Header from './header';

// ----------------------------------------------------------------------

export default function DashboardLayout({ children }) {
  const [openNav, setOpenNav] = useState(false);

  return (
    <>
      <Header onOpenNav={() => setOpenNav(true)} />

      <Nav openNav={openNav} onCloseNav={() => setOpenNav(false)} />

      <Box sx={{ minHeight: 1, display: 'flex' }}>
        <Main>{children}</Main>
      </Box>
    </>
  );
}

DashboardLayout.propTypes = {
  children: PropTypes.node,
};
```

## File: DemogAlx/src/layouts/dashboard/main.jsx
```javascript
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { HEADER, CONTENT } from './config-layout';

// ----------------------------------------------------------------------

export default function Main({ children, sx, ...other }) {
  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        minWidth: 0,
        minHeight: 1,
        display: 'flex',
        flexDirection: 'column',
        pt: { xs: `${HEADER.H_MOBILE + 40}px`, md: `${HEADER.H_DESKTOP + 56}px` },
        pb: { xs: 6, md: 10 },
        px: { xs: `${CONTENT.PX_MOBILE}px`, md: `${CONTENT.PX_DESKTOP}px` },
        ...sx,
      }}
      {...other}
    >
      <Box sx={{ width: 1, maxWidth: CONTENT.MAX_WIDTH, mx: 'auto' }}>{children}</Box>
    </Box>
  );
}

Main.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};
```

## File: DemogAlx/src/layouts/dashboard/nav-links.js
```javascript
const NAV_LINKS = [{ title: 'Dashboard', path: '/', icon: 'tabler:layout-dashboard' }];

export default NAV_LINKS;
```

## File: DemogAlx/src/pages/app.jsx
```javascript
import { Helmet } from 'react-helmet-async';

import { AppView } from 'src/sections/overview/view';

export default function AppPage() {
  return (
    <>
      <Helmet>
        <title>DemogAlx | Dashboard</title>
        <meta
          name="description"
          content="DemogAlx real-time age and gender analytics dashboard"
        />
      </Helmet>

      <AppView />
    </>
  );
}
```

## File: DemogAlx/src/pages/login.jsx
```javascript
import { Helmet } from 'react-helmet-async';

import { LoginView } from 'src/sections/login';

// ----------------------------------------------------------------------

export default function LoginPage() {
  return (
    <>
      <Helmet>
        <title>Login | DemogAlx</title>
      </Helmet>

      <LoginView />
    </>
  );
}
```

## File: DemogAlx/src/pages/page-not-found.jsx
```javascript
import { Helmet } from 'react-helmet-async';

import { NotFoundView } from 'src/sections/error';

// ----------------------------------------------------------------------

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title> 404 Page Not Found </title>
      </Helmet>

      <NotFoundView />
    </>
  );
}
```

## File: DemogAlx/src/routes/components/index.js
```javascript
export { default as RouterLink } from './router-link';
```

## File: DemogAlx/src/routes/components/router-link.jsx
```javascript
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

// ----------------------------------------------------------------------

const RouterLink = forwardRef(({ href, ...other }, ref) => <Link ref={ref} to={href} {...other} />);

RouterLink.propTypes = {
  href: PropTypes.string,
};

export default RouterLink;
```

## File: DemogAlx/src/routes/hooks/index.js
```javascript
export { useRouter } from './use-router';
export { usePathname } from './use-pathname';
```

## File: DemogAlx/src/routes/hooks/use-pathname.js
```javascript
import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

// ----------------------------------------------------------------------

export function usePathname() {
  const { pathname } = useLocation();

  return useMemo(() => pathname, [pathname]);
}
```

## File: DemogAlx/src/routes/hooks/use-router.js
```javascript
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

// ----------------------------------------------------------------------

export function useRouter() {
  const navigate = useNavigate();

  const router = useMemo(
    () => ({
      back: () => navigate(-1),
      forward: () => navigate(1),
      reload: () => window.location.reload(),
      push: (href) => navigate(href),
      replace: (href) => navigate(href, { replace: true }),
    }),
    [navigate]
  );

  return router;
}
```

## File: DemogAlx/src/sections/error/index.js
```javascript
export { default as NotFoundView } from './not-found-view';
```

## File: DemogAlx/src/sections/login/index.js
```javascript
export { default as LoginView } from './login-view';
```

## File: DemogAlx/src/sections/overview/view/index.js
```javascript
export { default as AppView } from './app-view';
```

## File: DemogAlx/src/sections/overview/AgeGroupVisits.jsx
```javascript
import { useMemo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

const DEFAULT_COLORS = ['#4F7DF3', '#F0559B'];

export default function AgeGroupVisits({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { labels = [], series = [], colors = DEFAULT_COLORS } = chart ?? {};

  const chartSeries = useMemo(
    () => series.map((item) => ({ name: item.name, data: item.data ?? [] })),
    [series]
  );

  const chartConfig = useMemo(
    () => ({
      colors,
      legend: { show: false },
      stroke: { width: 0 },
      fill: { type: 'solid', opacity: 1 },
      plotOptions: {
        bar: {
          columnWidth: '44%',
          borderRadius: 8,
          borderRadiusApplication: 'end',
        },
      },
      xaxis: {
        categories: labels,
        labels: {
          style: {
            colors: theme.palette.text.secondary,
            fontSize: '12px',
            fontWeight: 600,
          },
        },
      },
      yaxis: {
        tickAmount: 4,
        labels: {
          style: {
            colors: theme.palette.text.secondary,
            fontSize: '12px',
          },
          formatter: (value) => fNumber(Math.round(value)),
        },
      },
      tooltip: {
        theme: 'light',
        shared: true,
        intersect: false,
        style: { fontSize: '12px' },
        y: {
          formatter: (value) => `${fNumber(value)} visits`,
        },
      },
      grid: {
        strokeDashArray: 4,
        borderColor: alpha(theme.palette.primary.main, 0.1),
        xaxis: { lines: { show: false } },
        padding: { left: 8, right: 8 },
      },
    }),
    [colors, labels, theme]
  );

  const chartOptions = useChart(chartConfig);

  return (
    <Card
      sx={{
        p: { xs: 2.5, md: 3.5 },
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 100% 0%, rgba(124, 92, 252, 0.14), transparent 42%), radial-gradient(circle at 0% 100%, rgba(34, 199, 169, 0.1), transparent 40%), #FFFFFF',
        border: '1px solid rgba(84, 40, 216, 0.12)',
        ...sx,
      }}
      {...other}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Box>
          <Typography variant="h6">{title}</Typography>

          {subheader && (
            <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
              {subheader}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={2.5}>
          {chartSeries.map((item, index) => (
            <Stack key={item.name} direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: colors[index % colors.length],
                  boxShadow: `0 0 0 3px ${alpha(colors[index % colors.length], 0.18)}`,
                }}
              />

              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {item.name}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>

      <Box sx={{ mt: 2, flexGrow: 1 }}>
        <Chart type="bar" series={chartSeries} options={chartOptions} height={320} width="100%" />
      </Box>
    </Card>
  );
}

AgeGroupVisits.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
```

## File: DemogAlx/src/sections/overview/GenderSplit.jsx
```javascript
import { useMemo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

const DEFAULT_COLORS = ['#F0559B', '#4F7DF3'];

export default function GenderSplit({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const { series = [], colors = DEFAULT_COLORS } = chart ?? {};

  const total = useMemo(
    () => series.reduce((sum, item) => sum + item.value, 0),
    [series]
  );

  const labels = useMemo(() => series.map((item) => item.label), [series]);

  const chartSeries = useMemo(() => series.map((item) => item.value), [series]);

  const chartConfig = useMemo(
    () => ({
      colors,
      labels,
      legend: { show: false },
      stroke: { width: 4, colors: ['#FFFFFF'] },
      fill: { type: 'solid', opacity: 1 },
      dataLabels: { enabled: false },
      tooltip: {
        theme: 'light',
        style: { fontSize: '12px' },
        y: {
          formatter: (value) => `${fNumber(value)} visits`,
        },
      },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                color: theme.palette.text.secondary,
                fontSize: '12px',
                fontWeight: 600,
                offsetY: -4,
              },
              value: {
                color: theme.palette.text.primary,
                fontFamily: theme.typography.fontSecondaryFamily,
                fontSize: '32px',
                fontWeight: 600,
                offsetY: 4,
              },
              total: {
                show: true,
                label: 'Total visits',
                color: theme.palette.text.secondary,
                fontSize: '12px',
                fontWeight: 600,
                formatter: () => fNumber(total),
              },
            },
          },
        },
      },
    }),
    [colors, labels, theme, total]
  );

  const chartOptions = useChart(chartConfig);

  return (
    <Card
      sx={{
        p: { xs: 2.5, md: 3.5 },
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 100% 100%, rgba(240, 85, 155, 0.14), transparent 45%), radial-gradient(circle at 0% 0%, rgba(79, 125, 243, 0.12), transparent 45%), #FFFFFF',
        border: '1px solid rgba(227, 77, 151, 0.14)',
        ...sx,
      }}
      {...other}
    >
      <Box>
        <Typography variant="h6">{title}</Typography>

        {subheader && (
          <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
            {subheader}
          </Typography>
        )}
      </Box>

      <Box sx={{ my: 1 }}>
        <Chart
          type="donut"
          series={chartSeries}
          options={chartOptions}
          height={236}
          width="100%"
        />
      </Box>

      <Stack spacing={1.25} sx={{ mt: 1.5 }}>
        {series.map((item, index) => {
          const color = colors[index % colors.length] ?? theme.palette.primary.main;
          const percent = total ? Math.round((item.value / total) * 100) : 0;

          return (
            <Stack
              key={item.label}
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{
                px: 1.75,
                py: 1.25,
                borderRadius: 3,
                backgroundColor: alpha(color, 0.09),
                border: `1px solid ${alpha(color, 0.14)}`,
              }}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: color,
                  boxShadow: `0 0 0 3px ${alpha(color, 0.18)}`,
                }}
              />

              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item.label}
              </Typography>

              <Box sx={{ flexGrow: 1 }} />

              <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {fNumber(item.value)}
              </Typography>

              <Box
                sx={{
                  minWidth: 48,
                  textAlign: 'center',
                  px: 1,
                  py: 0.35,
                  borderRadius: 999,
                  backgroundColor: alpha(color, 0.16),
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color }}>
                  {percent}%
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}

GenderSplit.propTypes = {
  chart: PropTypes.object,
  subheader: PropTypes.string,
  sx: PropTypes.object,
  title: PropTypes.string,
};
```

## File: DemogAlx/src/theme/shadows.js
```javascript
import { alpha } from '@mui/material/styles';

import { grey } from './palette';

// ----------------------------------------------------------------------

export function shadows() {
  const transparent1 = alpha(grey[500], 0.2);
  const transparent2 = alpha(grey[500], 0.14);
  const transparent3 = alpha(grey[500], 0.12);

  return [
    'none',
    `0px 2px 1px -1px ${transparent1},0px 1px 1px 0px ${transparent2},0px 1px 3px 0px ${transparent3}`,
    `0px 3px 1px -2px ${transparent1},0px 2px 2px 0px ${transparent2},0px 1px 5px 0px ${transparent3}`,
    `0px 3px 3px -2px ${transparent1},0px 3px 4px 0px ${transparent2},0px 1px 8px 0px ${transparent3}`,
    `0px 2px 4px -1px ${transparent1},0px 4px 5px 0px ${transparent2},0px 1px 10px 0px ${transparent3}`,
    `0px 3px 5px -1px ${transparent1},0px 5px 8px 0px ${transparent2},0px 1px 14px 0px ${transparent3}`,
    `0px 3px 5px -1px ${transparent1},0px 6px 10px 0px ${transparent2},0px 1px 18px 0px ${transparent3}`,
    `0px 4px 5px -2px ${transparent1},0px 7px 10px 1px ${transparent2},0px 2px 16px 1px ${transparent3}`,
    `0px 5px 5px -3px ${transparent1},0px 8px 10px 1px ${transparent2},0px 3px 14px 2px ${transparent3}`,
    `0px 5px 6px -3px ${transparent1},0px 9px 12px 1px ${transparent2},0px 3px 16px 2px ${transparent3}`,
    `0px 6px 6px -3px ${transparent1},0px 10px 14px 1px ${transparent2},0px 4px 18px 3px ${transparent3}`,
    `0px 6px 7px -4px ${transparent1},0px 11px 15px 1px ${transparent2},0px 4px 20px 3px ${transparent3}`,
    `0px 7px 8px -4px ${transparent1},0px 12px 17px 2px ${transparent2},0px 5px 22px 4px ${transparent3}`,
    `0px 7px 8px -4px ${transparent1},0px 13px 19px 2px ${transparent2},0px 5px 24px 4px ${transparent3}`,
    `0px 7px 9px -4px ${transparent1},0px 14px 21px 2px ${transparent2},0px 5px 26px 4px ${transparent3}`,
    `0px 8px 9px -5px ${transparent1},0px 15px 22px 2px ${transparent2},0px 6px 28px 5px ${transparent3}`,
    `0px 8px 10px -5px ${transparent1},0px 16px 24px 2px ${transparent2},0px 6px 30px 5px ${transparent3}`,
    `0px 8px 11px -5px ${transparent1},0px 17px 26px 2px ${transparent2},0px 6px 32px 5px ${transparent3}`,
    `0px 9px 11px -5px ${transparent1},0px 18px 28px 2px ${transparent2},0px 7px 34px 6px ${transparent3}`,
    `0px 9px 12px -6px ${transparent1},0px 19px 29px 2px ${transparent2},0px 7px 36px 6px ${transparent3}`,
    `0px 10px 13px -6px ${transparent1},0px 20px 31px 3px ${transparent2},0px 8px 38px 7px ${transparent3}`,
    `0px 10px 13px -6px ${transparent1},0px 21px 33px 3px ${transparent2},0px 8px 40px 7px ${transparent3}`,
    `0px 10px 14px -6px ${transparent1},0px 22px 35px 3px ${transparent2},0px 8px 42px 7px ${transparent3}`,
    `0px 11px 14px -7px ${transparent1},0px 23px 36px 3px ${transparent2},0px 9px 44px 8px ${transparent3}`,
    `0px 11px 15px -7px ${transparent1},0px 24px 38px 3px ${transparent2},0px 9px 46px 8px ${transparent3}`,
  ];
}
```

## File: DemogAlx/src/app.css
```css
/* smooth page scrolling */
html {
  scroll-behavior: smooth;
}

body {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* keep chart text consistent with the interface */
.apexcharts-text,
.apexcharts-legend-text {
  font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif !important;
}
```

## File: DemogAlx/jsconfig.json
```json
{
  "compilerOptions": {
    "baseUrl": "."
  }
}
```

## File: age_gen_detect/backapi.py
```python
import logging
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from functools import wraps

from flask import Flask, jsonify, request, session
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash

from db import db_connection, init_db

# ----------------------------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def load_secret_key():
    secret_key = os.environ.get('DEMOGALX_SECRET_KEY')
    if secret_key:
        return secret_key

    logger.warning(
        'DEMOGALX_SECRET_KEY is not set; using an ephemeral key. '
        'Set it in production so sessions survive restarts.'
    )
    return secrets.token_hex(32)


def load_cors_origins():
    configured = os.environ.get(
        'DEMOGALX_CORS_ORIGINS',
        'http://localhost:3030,http://127.0.0.1:3030',
    )
    return [origin.strip() for origin in configured.split(',') if origin.strip()]


app = Flask(__name__)
app.config.update(
    SECRET_KEY=load_secret_key(),
    SESSION_COOKIE_NAME='demogalx_session',
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=os.environ.get('DEMOGALX_COOKIE_SECURE', '0').lower()
    in {'1', 'true', 'yes', 'on'},
    PERMANENT_SESSION_LIFETIME=timedelta(days=7),
    SESSION_REFRESH_EACH_REQUEST=True,
)

CORS(app, origins=load_cors_origins(), supports_credentials=True)

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=[],
    storage_uri=os.environ.get('DEMOGALX_RATELIMIT_STORAGE_URI', 'memory://'),
)

DATE_ONLY_PATTERN = re.compile(r'^\d{4}-\d{2}-\d{2}$')

init_db()

# ----------------------------------------------------------------------


def serialize_user(row):
    return {
        'id': row['id'],
        'email': row['email'],
        'displayName': row['display_name'],
    }


def load_session_user():
    user_id = session.get('user_id')
    if not user_id:
        return None

    with db_connection() as connection:
        user = connection.execute(
            'SELECT id, email, display_name FROM users WHERE id = ?',
            (user_id,),
        ).fetchone()

    if user is None:
        session.clear()
        return None

    return user


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = load_session_user()
        if user is None:
            return jsonify(error='Authentication required'), 401
        return view(user, *args, **kwargs)

    return wrapped


def parse_filter_timestamp(raw_value, *, end_of_day, field_name):
    value = raw_value.strip()
    if not value:
        raise ValueError(f'The "{field_name}" filter must not be empty')

    normalized = value[:-1] + '+00:00' if value.endswith('Z') else value
    is_date_only = bool(DATE_ONLY_PATTERN.match(value))

    try:
        parsed = datetime.fromisoformat(normalized)
    except ValueError as error:
        raise ValueError(
            f'Invalid "{field_name}" filter; use ISO 8601 (YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS)'
        ) from error

    if parsed.tzinfo is not None:
        parsed = parsed.astimezone(timezone.utc).replace(tzinfo=None)

    if is_date_only and end_of_day:
        parsed = parsed.replace(hour=23, minute=59, second=59)

    return parsed.strftime('%Y-%m-%d %H:%M:%S')


# ----------------------------------------------------------------------


@app.errorhandler(HTTPException)
def handle_http_exception(error):
    return jsonify(error=error.description), error.code


@app.errorhandler(429)
def handle_rate_limit(_error):
    return jsonify(error='Too many login attempts. Please try again later.'), 429


@app.errorhandler(500)
def handle_internal_error(error):
    logger.exception('Unhandled server error: %s', error)
    return jsonify(error='Internal server error'), 500


# ----------------------------------------------------------------------


@app.route('/api/auth/login', methods=['POST'])
@limiter.limit('5 per minute')
def login():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error='Email and password are required'), 400

    email = str(payload.get('email') or '').strip().lower()
    password = payload.get('password')

    if not email or not isinstance(password, str) or not password:
        return jsonify(error='Email and password are required'), 400

    with db_connection() as connection:
        user = connection.execute(
            'SELECT id, email, display_name, password_hash FROM users WHERE email = ?',
            (email,),
        ).fetchone()

    if user is None or not check_password_hash(user['password_hash'], password):
        return jsonify(error='Invalid email or password'), 401

    session.clear()
    session.permanent = True
    session['user_id'] = user['id']

    return jsonify(user=serialize_user(user))


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify(message='Logged out')


@app.route('/api/auth/me', methods=['GET'])
def current_user():
    user = load_session_user()
    if user is None:
        return jsonify(error='Authentication required'), 401
    return jsonify(user=serialize_user(user))


@app.route('/api/predictions/aggregated', methods=['GET'])
@login_required
def get_aggregated_predictions(_user):
    from_filter = (request.args.get('from') or '').strip()
    to_filter = (request.args.get('to') or '').strip()

    where_clauses = []
    query_params = []

    try:
        if from_filter:
            from_timestamp = parse_filter_timestamp(
                from_filter, end_of_day=False, field_name='from'
            )
        else:
            from_timestamp = None

        if to_filter:
            to_timestamp = parse_filter_timestamp(to_filter, end_of_day=True, field_name='to')
        else:
            to_timestamp = None
    except ValueError as error:
        return jsonify(error=str(error)), 400

    if from_timestamp and to_timestamp and from_timestamp > to_timestamp:
        return jsonify(error='The "from" filter must be before or equal to the "to" filter'), 400

    if from_timestamp:
        where_clauses.append('created_at >= ?')
        query_params.append(from_timestamp)

    if to_timestamp:
        where_clauses.append('created_at <= ?')
        query_params.append(to_timestamp)

    where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ''

    query = f'''
        SELECT
            gender,
            CASE
                WHEN age IS NULL THEN NULL
                WHEN age <= 10 THEN '0-10'
                WHEN age <= 20 THEN '11-20'
                WHEN age <= 30 THEN '21-30'
                WHEN age <= 40 THEN '31-40'
                WHEN age <= 50 THEN '41-50'
                WHEN age <= 60 THEN '51-60'
                ELSE '61+'
            END AS age_range,
            COUNT(*) AS count
        FROM predictions
        {where_sql}
        GROUP BY gender, age_range
    '''

    with db_connection() as connection:
        rows = connection.execute(query, query_params).fetchall()

    aggregated_predictions = {}
    for row in rows:
        if row['age_range'] is None:
            continue
        aggregated_predictions.setdefault(row['gender'], {})[row['age_range']] = row['count']

    return jsonify(aggregated_predictions)


if __name__ == '__main__':
    debug_enabled = os.environ.get('FLASK_DEBUG', '').strip().lower() in {'1', 'true', 'yes', 'on'}
    app.run(
        host=os.environ.get('DEMOGALX_HOST', '127.0.0.1'),
        port=int(os.environ.get('DEMOGALX_PORT', '5000')),
        debug=debug_enabled,
    )
```

## File: age_gen_detect/p1.py
```python
import math
import os
import sys
import time
from collections import Counter, deque
from statistics import median

import cv2
import numpy as np
from tensorflow.keras.models import load_model

from db import get_db_connection, init_db

# ----------------------------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.environ.get(
    'DEMOGALX_MODEL_PATH',
    os.path.join(BASE_DIR, '..', 'age_gender_detection_model.h5'),
)

GENDER_LABELS = {0: 'Male', 1: 'Female'}
INPUT_SIZE = (128, 128)
SMOOTHING_WINDOW = 100
INFERENCE_INTERVAL_SECONDS = 0.5
WRITE_INTERVAL_SECONDS = 10
MIN_FACE_SIZE = (30, 30)
TRACK_MATCH_FACTOR = 0.9
MIN_TRACK_DISTANCE = 60.0


def preprocess_image(image):
    """Convert a BGR face crop into the model's float32 grayscale input."""
    if image is None or image.size == 0:
        raise ValueError('Cannot preprocess an empty face crop')

    if image.ndim == 3:
        gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray_image = image

    resized_image = cv2.resize(gray_image, INPUT_SIZE)
    normalized_image = resized_image.astype(np.float32) / 255.0
    return normalized_image.reshape(1, 128, 128, 1)


def predict_age_and_gender(model, image):
    processed_image = preprocess_image(image)
    pred_gender, pred_age = model(processed_image, training=False)

    gender_score = float(np.asarray(pred_gender, dtype=np.float32).reshape(-1)[0])
    age_prediction = float(np.asarray(pred_age, dtype=np.float32).reshape(-1)[0])

    gender_label = GENDER_LABELS[int(round(gender_score))]
    age = int(np.clip(round(age_prediction), 0, 120))
    return gender_label, age


def create_track(center, frame_index):
    return {
        'center': center,
        'last_seen': frame_index,
        'last_inference': None,
        'genders': deque(maxlen=SMOOTHING_WINDOW),
        'ages': deque(maxlen=SMOOTHING_WINDOW),
        'gender': None,
        'age': None,
    }


def find_track(tracks, center, face_size, frame_index):
    """Find the nearest unmatched track for a face in the current frame."""
    match_threshold = max(MIN_TRACK_DISTANCE, TRACK_MATCH_FACTOR * face_size)
    best_track = None
    best_distance = None

    for track in tracks:
        if track['last_seen'] == frame_index:
            continue

        distance = math.hypot(center[0] - track['center'][0], center[1] - track['center'][1])
        if distance <= match_threshold and (best_distance is None or distance < best_distance):
            best_track = track
            best_distance = distance

    return best_track


def update_smoothed_prediction(track, gender, age):
    track['genders'].append(gender)
    track['ages'].append(age)
    track['gender'] = Counter(track['genders']).most_common(1)[0][0]
    track['age'] = max(0, int(round(float(median(track['ages'])))))


def run_detector():
    model_path = os.path.abspath(MODEL_PATH)
    if not os.path.exists(model_path):
        print(f'Error: model file not found at {model_path}', file=sys.stderr)
        return 1

    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    )
    if face_cascade.empty():
        print('Error: OpenCV could not load the face detection cascade.', file=sys.stderr)
        return 1

    init_db()
    model = load_model(model_path, compile=False)

    camera_index = int(os.environ.get('DEMOGALX_CAMERA_INDEX', '0'))
    cap = None
    connection = None
    window_created = False

    try:
        cap = cv2.VideoCapture(camera_index)
        if not cap.isOpened():
            print(
                f'Error: could not open webcam at index {camera_index}. '
                'Check that a camera is connected and not in use by another app.',
                file=sys.stderr,
            )
            return 1

        connection = get_db_connection()
        tracks = []
        frame_index = 0
        last_log_time = None

        while True:
            ret, frame = cap.read()
            if not ret:
                print('Warning: the webcam stream ended unexpectedly.', file=sys.stderr)
                break

            gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(
                gray_frame,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=MIN_FACE_SIZE,
            )

            for (x, y, w, h) in faces:
                face = frame[y : y + h, x : x + w]
                center = (x + (w / 2.0), y + (h / 2.0))
                track = find_track(tracks, center, max(w, h), frame_index)

                if track is None:
                    track = create_track(center, frame_index)
                    tracks.append(track)
                else:
                    track['center'] = center
                    track['last_seen'] = frame_index

                now = time.monotonic()
                should_infer = (
                    track['last_inference'] is None
                    or now - track['last_inference'] >= INFERENCE_INTERVAL_SECONDS
                )

                if should_infer:
                    try:
                        gender, age = predict_age_and_gender(model, face)
                    except (cv2.error, ValueError) as error:
                        print(f'Warning: skipping a face frame: {error}', file=sys.stderr)
                        track['last_seen'] = frame_index
                        continue

                    update_smoothed_prediction(track, gender, age)
                    track['last_inference'] = now

                cv2.rectangle(frame, (x, y), (x + w, y + h), (216, 40, 84), 2)
                cv2.putText(
                    frame,
                    f'{track["gender"]}, age {track["age"]}',
                    (x, max(20, y - 10)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.75,
                    (36, 179, 34),
                    2,
                )

                if last_log_time is None or now - last_log_time >= WRITE_INTERVAL_SECONDS:
                    connection.execute(
                        '''
                        INSERT INTO predictions (gender, age, created_at)
                        VALUES (?, ?, CURRENT_TIMESTAMP)
                        ''',
                        (track['gender'], track['age']),
                    )
                    connection.commit()
                    last_log_time = now

            # Drop tracks that were not seen this frame. This resets smoothing
            # after the face leaves, and also clears all buffers on no-face frames.
            tracks = [track for track in tracks if track['last_seen'] == frame_index]

            if not window_created:
                window_created = True

            cv2.imshow('DemogAlx - Age and Gender Detection', frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

            frame_index += 1

        return 0
    finally:
        if connection is not None:
            connection.close()
        if cap is not None:
            cap.release()
        if window_created:
            try:
                cv2.destroyAllWindows()
            except cv2.error:
                pass


if __name__ == '__main__':
    sys.exit(run_detector())
```

## File: DemogAlx/src/components/chart/use-chart.js
```javascript
import { useMemo } from 'react';
import merge from 'lodash/merge';

import { alpha, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// ----------------------------------------------------------------------

export default function useChart(options) {
  const theme = useTheme();
  const smUp = useMediaQuery(theme.breakpoints.up('sm'));

  return useMemo(() => {
    const LABEL_TOTAL = {
      show: true,
      label: 'Total',
      color: theme.palette.text.secondary,
      fontSize: theme.typography.subtitle2.fontSize,
      fontWeight: theme.typography.subtitle2.fontWeight,
      lineHeight: theme.typography.subtitle2.lineHeight,
    };

    const LABEL_VALUE = {
      offsetY: 8,
      color: theme.palette.text.primary,
      fontSize: theme.typography.h3.fontSize,
      fontWeight: theme.typography.h3.fontWeight,
      lineHeight: theme.typography.h3.lineHeight,
    };

    const baseOptions = {
      // Colors
      colors: [
        theme.palette.primary.main,
        theme.palette.warning.main,
        theme.palette.info.main,
        theme.palette.error.main,
        theme.palette.success.main,
        theme.palette.warning.dark,
        theme.palette.success.darker,
        theme.palette.info.dark,
        theme.palette.info.darker,
      ],

      // Chart
      chart: {
        toolbar: { show: false },
        zoom: { enabled: false },
        foreColor: theme.palette.text.disabled,
        fontFamily: theme.typography.fontFamily,
      },

      // States
      states: {
        hover: {
          filter: {
            type: 'lighten',
            value: 0.04,
          },
        },
        active: {
          filter: {
            type: 'darken',
            value: 0.88,
          },
        },
      },

      // Fill
      fill: {
        opacity: 1,
        gradient: {
          type: 'vertical',
          shadeIntensity: 0,
          opacityFrom: 0.4,
          opacityTo: 0,
          stops: [0, 100],
        },
      },

      // Datalabels
      dataLabels: {
        enabled: false,
      },

      // Stroke
      stroke: {
        width: 3,
        curve: 'smooth',
        lineCap: 'round',
      },

      // Grid
      grid: {
        strokeDashArray: 3,
        borderColor: theme.palette.divider,
        xaxis: {
          lines: {
            show: false,
          },
        },
      },

      // Xaxis
      xaxis: {
        axisBorder: { show: false },
        axisTicks: { show: false },
      },

      // Markers
      markers: {
        size: 0,
        strokeColors: theme.palette.background.paper,
      },

      // Tooltip
      tooltip: {
        theme: false,
        x: {
          show: true,
        },
      },

      // Legend
      legend: {
        show: true,
        fontSize: 13,
        position: 'top',
        horizontalAlign: 'right',
        markers: {
          radius: 12,
        },
        fontWeight: 500,
        itemMargin: {
          horizontal: 8,
        },
        labels: {
          colors: theme.palette.text.primary,
        },
      },

      // plotOptions
      plotOptions: {
        // Bar
        bar: {
          borderRadius: smUp ? 3 : 1,
          columnWidth: '28%',
          borderRadiusApplication: 'end',
          borderRadiusWhenStacked: 'last',
        },

        // Pie + Donut
        pie: {
          donut: {
            labels: {
              show: true,
              value: LABEL_VALUE,
              total: LABEL_TOTAL,
            },
          },
        },

        // Radialbar
        radialBar: {
          track: {
            strokeWidth: '100%',
            background: alpha(theme.palette.grey[500], 0.16),
          },
          dataLabels: {
            value: LABEL_VALUE,
            total: LABEL_TOTAL,
          },
        },

        // Radar
        radar: {
          polygons: {
            fill: { colors: ['transparent'] },
            strokeColors: theme.palette.divider,
            connectorColors: theme.palette.divider,
          },
        },

        // polarArea
        polarArea: {
          rings: {
            strokeColor: theme.palette.divider,
          },
          spokes: {
            connectorColors: theme.palette.divider,
          },
        },
      },

      // Responsive
      responsive: [
        {
          // sm
          breakpoint: theme.breakpoints.values.sm,
          options: {
            plotOptions: { bar: { columnWidth: '40%' } },
          },
        },
        {
          // md
          breakpoint: theme.breakpoints.values.md,
          options: {
            plotOptions: { bar: { columnWidth: '32%' } },
          },
        },
      ],
    };

    return merge({}, baseOptions, options);
  }, [theme, smUp, options]);
}
```

## File: DemogAlx/src/components/iconify/iconify.jsx
```javascript
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import { Icon, addCollection } from '@iconify/react/offline';

import Box from '@mui/material/Box';

import tablerIcons from './tabler-icons.json';

// ----------------------------------------------------------------------

addCollection(tablerIcons);

const Iconify = forwardRef(({ icon, width = 20, sx, ...other }, ref) => (
  <Box
    ref={ref}
    component={Icon}
    className="component-iconify"
    icon={icon}
    sx={{ width, height: width, ...sx }}
    {...other}
  />
));

Iconify.propTypes = {
  icon: PropTypes.oneOfType([PropTypes.element, PropTypes.string]),
  sx: PropTypes.object,
  width: PropTypes.number,
};

export default Iconify;
```

## File: DemogAlx/src/components/logo/logo.jsx
```javascript
import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

const Logo = forwardRef(({ disabledLink = false, sx, ...other }, ref) => {
  const logo = (
    <Box
      ref={ref}
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        fontSize: 21,
        fontWeight: 800,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        textDecoration: 'none',
        background: 'linear-gradient(120deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        color: 'transparent',
        ...sx,
      }}
      {...other}
    >
      DemogAlx
    </Box>
  );

  if (disabledLink) {
    return logo;
  }

  return (
    <Box
      component={RouterLink}
      href="/"
      sx={{ display: 'inline-flex', textDecoration: 'none' }}
      aria-label="DemogAlx home"
    >
      {logo}
    </Box>
  );
});

Logo.propTypes = {
  disabledLink: PropTypes.bool,
  sx: PropTypes.object,
};

export default Logo;
```

## File: DemogAlx/src/hooks/use-responsive.js
```javascript
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// ----------------------------------------------------------------------

export function useResponsive(query, start, end) {
  const theme = useTheme();

  let mediaQuery;

  if (query === 'up') {
    mediaQuery = theme.breakpoints.up(start);
  } else if (query === 'down') {
    mediaQuery = theme.breakpoints.down(start);
  } else if (query === 'between') {
    mediaQuery = theme.breakpoints.between(start, end);
  } else {
    mediaQuery = theme.breakpoints.only(start);
  }

  return useMediaQuery(mediaQuery);
}
```

## File: DemogAlx/src/layouts/dashboard/common/account-popover.jsx
```javascript
import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { useAuth } from 'src/auth';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function AccountPopover() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(null);

  const displayName = user?.displayName || 'Account';
  const email = user?.email || '';

  const handleOpen = (event) => {
    setOpen(event.currentTarget);
  };

  const handleClose = () => {
    setOpen(null);
  };

  const handleLogout = async () => {
    setOpen(null);
    await logout();
    router.replace('/login');
  };

  return (
    <>
      <ButtonBase
        onClick={handleOpen}
        aria-label="Account menu"
        sx={{
          px: { xs: 0, sm: 0.75 },
          py: 0.5,
          borderRadius: 999,
          '&:hover': { backgroundColor: 'rgba(84, 40, 216, 0.07)' },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
              color: 'common.white',
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 8px 18px -8px rgba(84, 40, 216, 0.8)',
            }}
          >
            {displayName.charAt(0).toUpperCase()}
          </Box>

          <Typography
            variant="body2"
            sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600, color: 'text.primary' }}
          >
            {displayName}
          </Typography>

          <Iconify
            icon="tabler:chevron-down"
            width={16}
            sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.disabled' }}
          />
        </Stack>
      </ButtonBase>

      <Popover
        open={!!open}
        anchorEl={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1.25,
            width: 250,
          },
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 2,
            background:
              'linear-gradient(135deg, rgba(84, 40, 216, 0.10) 0%, rgba(240, 85, 155, 0.10) 100%)',
          }}
        >
          <Typography variant="subtitle2" noWrap>
            {displayName}
          </Typography>

          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {email}
          </Typography>
        </Box>

        <Divider />

        <Box sx={{ p: 1 }}>
          <ButtonBase
            component="button"
            type="button"
            onClick={handleLogout}
            sx={{
              width: 1,
              px: 1.5,
              py: 1.25,
              justifyContent: 'flex-start',
              borderRadius: 2,
              color: '#C0356E',
              fontSize: 14,
              fontWeight: 600,
              '&:hover': { backgroundColor: 'rgba(227, 77, 151, 0.1)', color: '#A32459' },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Iconify icon="tabler:logout" width={18} />
              <Box component="span">Sign out</Box>
            </Stack>
          </ButtonBase>
        </Box>
      </Popover>
    </>
  );
}
```

## File: DemogAlx/src/layouts/dashboard/header.jsx
```javascript
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AppBar from '@mui/material/AppBar';
import IconButton from '@mui/material/IconButton';

import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useResponsive } from 'src/hooks/use-responsive';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

import NAV_LINKS from './nav-links';
import { HEADER, CONTENT } from './config-layout';
import AccountPopover from './common/account-popover';

// ----------------------------------------------------------------------

export default function Header({ onOpenNav }) {
  const pathname = usePathname();

  const mdUp = useResponsive('up', 'md');

  return (
    <AppBar
      position="fixed"
      sx={{
        top: 0,
        left: 0,
        right: 0,
        height: { xs: HEADER.H_MOBILE, md: HEADER.H_DESKTOP },
        justifyContent: 'center',
        borderBottom: '1px solid',
        borderColor: 'rgba(84, 40, 216, 0.10)',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 12px 34px -26px rgba(84, 40, 216, 0.5)',
        '&::after': {
          content: '""',
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -1,
          height: 3,
          background:
            'linear-gradient(90deg, #5428D8 0%, #7C5CFC 22%, #F0559B 48%, #FF9F43 74%, #22C7A9 100%)',
        },
      }}
    >
      <Box
        sx={{
          width: 1,
          maxWidth: CONTENT.MAX_WIDTH,
          height: 1,
          mx: 'auto',
          px: { xs: `${CONTENT.PX_MOBILE}px`, md: `${CONTENT.PX_DESKTOP}px` },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr auto', md: '1fr auto 1fr' },
          alignItems: 'center',
          columnGap: 2,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {!mdUp && (
            <IconButton onClick={onOpenNav} aria-label="Open navigation" sx={{ ml: -1 }}>
              <Iconify icon="tabler:menu-2" width={22} />
            </IconButton>
          )}

          <Logo sx={{ ml: { xs: 0, md: 0.5 } }} />
        </Stack>

        {mdUp && (
          <Stack component="nav" direction="row" spacing={1} sx={{ justifySelf: 'center' }}>
            {NAV_LINKS.map((item) => {
              const active = item.path === pathname;

              return (
                <Box
                  key={item.path}
                  component={RouterLink}
                  href={item.path}
                  sx={{
                    px: 2,
                    py: 0.85,
                    borderRadius: 999,
                    fontSize: 14,
                    fontWeight: active ? 700 : 600,
                    color: active ? '#FFFFFF' : 'text.secondary',
                    background: active
                      ? 'linear-gradient(135deg, #5428D8 0%, #E34D97 100%)'
                      : 'transparent',
                    boxShadow: active ? '0 10px 20px -12px rgba(84, 40, 216, 0.85)' : 'none',
                    textDecoration: 'none',
                    transition: 'color 160ms ease, background 160ms ease, box-shadow 160ms ease',
                    '&:hover': active
                      ? { color: '#FFFFFF' }
                      : { color: 'primary.main', backgroundColor: 'rgba(84, 40, 216, 0.07)' },
                  }}
                >
                  {item.title}
                </Box>
              );
            })}
          </Stack>
        )}

        <Stack direction="row" alignItems="center" spacing={1} sx={{ justifySelf: 'end' }}>
          <AccountPopover />
        </Stack>
      </Box>
    </AppBar>
  );
}

Header.propTypes = {
  onOpenNav: PropTypes.func,
};
```

## File: DemogAlx/src/layouts/dashboard/nav.jsx
```javascript
import { useEffect } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';
import { useRouter, usePathname } from 'src/routes/hooks';

import { useAuth } from 'src/auth';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

import NAV_LINKS from './nav-links';

// ----------------------------------------------------------------------

export default function Nav({ openNav, onCloseNav }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const displayName = user?.displayName || 'Account';
  const email = user?.email || '';

  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    onCloseNav();
    await logout();
    router.replace('/login');
  };

  return (
    <Drawer
      open={openNav}
      onClose={onCloseNav}
      PaperProps={{
        sx: {
          width: 300,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid rgba(84, 40, 216, 0.10)',
          background:
            'radial-gradient(circle at 100% 0%, rgba(240, 85, 155, 0.16), transparent 42%), radial-gradient(circle at 0% 100%, rgba(56, 189, 248, 0.16), transparent 42%), linear-gradient(180deg, #FFFFFF 0%, #F9F5FF 100%)',
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Logo />

        <IconButton onClick={onCloseNav} aria-label="Close navigation" sx={{ mr: -1 }}>
          <Iconify icon="tabler:x" width={20} />
        </IconButton>
      </Stack>

      <Stack component="nav" spacing={1} sx={{ mt: 5 }}>
        {NAV_LINKS.map((item) => {
          const active = item.path === pathname;

          return (
            <Stack
              key={item.path}
              component={RouterLink}
              href={item.path}
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                px: 1.75,
                py: 1.35,
                borderRadius: 999,
                textDecoration: 'none',
                color: active ? '#FFFFFF' : 'text.secondary',
                background: active
                  ? 'linear-gradient(135deg, #5428D8 0%, #E34D97 100%)'
                  : 'transparent',
                boxShadow: active ? '0 12px 24px -14px rgba(84, 40, 216, 0.85)' : 'none',
                fontSize: 14,
                fontWeight: active ? 700 : 600,
                transition: 'background 160ms ease, color 160ms ease',
                '&:hover': active
                  ? { color: '#FFFFFF' }
                  : { backgroundColor: 'rgba(84, 40, 216, 0.07)', color: 'primary.main' },
              }}
            >
              <Iconify icon={item.icon} width={20} />
              {item.title}
            </Stack>
          );
        })}
      </Stack>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />

      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ pt: 2.5 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
            color: 'common.white',
            fontSize: 13,
            fontWeight: 700,
            boxShadow: '0 8px 18px -8px rgba(84, 40, 216, 0.8)',
          }}
        >
          {displayName.charAt(0).toUpperCase()}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {displayName}
          </Typography>

          <Typography variant="caption" noWrap sx={{ display: 'block', color: 'text.secondary' }}>
            {email}
          </Typography>
        </Box>
      </Stack>

      <Stack
        component="button"
        type="button"
        onClick={handleLogout}
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          mt: 2,
          px: 1.75,
          py: 1.35,
          width: 1,
          border: 0,
          cursor: 'pointer',
          borderRadius: 999,
          color: '#C0356E',
          backgroundColor: 'rgba(227, 77, 151, 0.09)',
          textDecoration: 'none',
          fontFamily: 'inherit',
          fontSize: 14,
          fontWeight: 600,
          transition: 'background 160ms ease',
          '&:hover': { backgroundColor: 'rgba(227, 77, 151, 0.16)', color: '#A32459' },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
          },
        }}
      >
        <Iconify icon="tabler:logout" width={20} />
        Sign out
      </Stack>
    </Drawer>
  );
}

Nav.propTypes = {
  openNav: PropTypes.bool,
  onCloseNav: PropTypes.func,
};
```

## File: DemogAlx/src/routes/sections.jsx
```javascript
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
```

## File: DemogAlx/src/sections/error/not-found-view.jsx
```javascript
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function NotFoundView() {
  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1,
          p: { xs: 3, sm: 5 },
        }}
      >
        <Logo />
      </Box>

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 3,
          py: 12,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            width: 1,
            maxWidth: 620,
            textAlign: 'center',
            p: { xs: 4, md: 6 },
            borderRadius: '32px',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            backgroundColor: 'rgba(255, 255, 255, 0.78)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 40px 90px -44px rgba(84, 40, 216, 0.5)',
          }}
        >
          <Typography
            component="div"
            sx={{
              fontFamily: "'Source Serif 4', Georgia, serif",
              fontSize: { xs: 96, md: 132 },
              fontWeight: 600,
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
              background: 'linear-gradient(120deg, #5428D8 0%, #E34D97 52%, #FF9F43 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
            }}
          >
            404
          </Typography>

          <Typography variant="h3" sx={{ mt: 2.5 }}>
            Sorry, page not found!
          </Typography>

          <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
            Sorry, we couldn’t find the page you’re looking for. Perhaps you’ve mistyped the URL? Be
            sure to check your spelling.
          </Typography>

          <Button
            href="/"
            size="large"
            variant="contained"
            component={RouterLink}
            startIcon={<Iconify icon="tabler:home" width={18} />}
            sx={{ mt: 4 }}
          >
            Go to Home
          </Button>
        </Box>
      </Box>
    </>
  );
}
```

## File: DemogAlx/src/sections/login/login-view.jsx
```javascript
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';

import { useAuth } from 'src/auth';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FEATURES = [
  { icon: 'tabler:chart-bar', label: 'Live age-group distribution' },
  { icon: 'tabler:users', label: 'Gender balance at a glance' },
  { icon: 'tabler:file-text', label: 'Concise one-page PDF reports' },
];

export default function LoginView() {
  const router = useRouter();
  const location = useLocation();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from;
  const redirectTo = from?.pathname
    ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
    : '/';

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setCredentials((previous) => ({ ...previous, [name]: value }));
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const email = credentials.email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(email) || !credentials.password) {
      setSubmitError('Invalid email or password');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await login(email, credentials.password);
      router.replace(redirectTo);
    } catch (error) {
      const status = error?.response?.status;

      if (status === 400 || status === 401) {
        setSubmitError('Invalid email or password');
      } else if (status === 429) {
        setSubmitError(
          error?.response?.data?.error || 'Too many login attempts. Please try again later.'
        );
      } else {
        setSubmitError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 5 },
      }}
    >
      {/* Ambient colour blobs */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          width: 460,
          height: 460,
          borderRadius: '50%',
          top: -180,
          left: -140,
          background: 'radial-gradient(circle, rgba(124, 92, 252, 0.45), transparent 65%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          width: 420,
          height: 420,
          borderRadius: '50%',
          bottom: -180,
          right: -120,
          background: 'radial-gradient(circle, rgba(240, 85, 155, 0.42), transparent 65%)',
          pointerEvents: 'none',
        }}
      />

      <Card
        sx={{
          position: 'relative',
          zIndex: 1,
          width: 1,
          maxWidth: 1040,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.7)',
          borderRadius: '32px',
          boxShadow: '0 44px 100px -44px rgba(84, 40, 216, 0.6)',
        }}
      >
        {/* Brand panel */}
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: { xs: 3, sm: 4, md: 5 },
            minHeight: { xs: 240, md: 580 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#FFFFFF',
            background:
              'linear-gradient(155deg, #2F168F 0%, #5428D8 36%, #9B45D8 66%, #F0559B 100%)',
            '&::before': {
              content: '""',
              position: 'absolute',
              width: 320,
              height: 320,
              borderRadius: '50%',
              top: -120,
              right: -90,
              background: 'radial-gradient(circle, rgba(56, 189, 248, 0.55), transparent 68%)',
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              width: 300,
              height: 300,
              borderRadius: '50%',
              bottom: -130,
              left: -80,
              background: 'radial-gradient(circle, rgba(255, 159, 67, 0.5), transparent 68%)',
            },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Logo
              disabledLink
              sx={{
                fontSize: 25,
                background: 'linear-gradient(120deg, #FFFFFF 0%, #FFE3F2 60%, #FFD1A8 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            />
          </Box>

          <Box sx={{ position: 'relative', zIndex: 1, mt: { xs: 4, md: 0 } }}>
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255, 255, 255, 0.78)', letterSpacing: '0.16em' }}
            >
              Audience intelligence
            </Typography>

            <Typography
              variant="h2"
              sx={{ mt: 1.5, color: '#FFFFFF', maxWidth: 400, fontSize: { xs: 30, md: 42 } }}
            >
              Turn every visit into a clearer picture.
            </Typography>

            <Typography
              sx={{
                mt: 2,
                color: 'rgba(255, 255, 255, 0.84)',
                maxWidth: 390,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Real-time age and gender insights with colourful dashboards and concise reports.
            </Typography>

            <Stack spacing={1.5} sx={{ mt: 4, display: { xs: 'none', sm: 'flex' } }}>
              {FEATURES.map((feature) => (
                <Stack key={feature.label} direction="row" alignItems="center" spacing={1.5}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      backgroundColor: 'rgba(255, 255, 255, 0.18)',
                      border: '1px solid rgba(255, 255, 255, 0.24)',
                      color: '#FFFFFF',
                    }}
                  >
                    <Iconify icon={feature.icon} width={18} />
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{ color: 'rgba(255, 255, 255, 0.92)', fontWeight: 500 }}
                  >
                    {feature.label}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Typography
            variant="caption"
            sx={{
              position: 'relative',
              zIndex: 1,
              mt: 4,
              color: 'rgba(255, 255, 255, 0.72)',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            DemogAlx · Real-time age &amp; gender analytics
          </Typography>
        </Box>

        {/* Form panel */}
        <Box
          sx={{
            p: { xs: 3, sm: 4.5, md: 6 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
            Welcome back
          </Typography>

          <Typography variant="h2" sx={{ mt: 1.5, fontSize: { xs: 30, md: 38 } }}>
            Sign in to DemogAlx
          </Typography>

          <Typography variant="body2" sx={{ mt: 1.5, mb: 4, color: 'text.secondary' }}>
            Enter your details to access the customer analytics dashboard.
          </Typography>

          <Stack component="form" spacing={2.5} onSubmit={handleSubmit} noValidate>
            {submitError && (
              <Alert severity="error" sx={{ borderRadius: '14px' }}>
                {submitError}
              </Alert>
            )}

            <TextField
              fullWidth
              name="email"
              type="email"
              label="Email address"
              value={credentials.email}
              onChange={handleInputChange}
              autoComplete="email"
              inputProps={{ autoCapitalize: 'none', spellCheck: false }}
            />

            <TextField
              fullWidth
              name="password"
              label="Password"
              value={credentials.password}
              type={showPassword ? 'text' : 'password'}
              onChange={handleInputChange}
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((previous) => !previous)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <Iconify icon={showPassword ? 'tabler:eye-off' : 'tabler:eye'} width={20} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button fullWidth size="large" type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
      </Card>
    </Box>
  );
}
```

## File: DemogAlx/src/sections/overview/view/app-view.jsx
```javascript
import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';

import usePolling from 'src/hooks/use-polling';

import { fetchAggregatedPredictions } from 'src/apiService';

import Iconify from 'src/components/iconify';

import Cards from '../Cards';
import GenderSplit from '../GenderSplit';
import AgeGroupVisits from '../AgeGroupVisits';

// ----------------------------------------------------------------------

const AGE_RANGES = ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61+'];
const POLL_INTERVAL_MS = 5000;

function sumValues(rangeMap) {
  return Object.values(rangeMap ?? {}).reduce((total, value) => total + value, 0);
}

function readStoredReportCount() {
  try {
    const storedCount = Number.parseInt(localStorage.getItem('reportCount') ?? '', 10);
    return Number.isFinite(storedCount) && storedCount >= 0 ? storedCount : 0;
  } catch (storageError) {
    return 0;
  }
}

// ----------------------------------------------------------------------

export default function AppView() {
  const {
    data,
    error: apiError,
    isStale,
    refresh,
  } = usePolling(fetchAggregatedPredictions, { intervalMs: POLL_INTERVAL_MS });

  const [reportError, setReportError] = useState(false);
  const [reportCount, setReportCount] = useState(readStoredReportCount);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('reportCount', String(reportCount));
    } catch (storageError) {
      // Local storage can be unavailable in private or restricted contexts.
    }
  }, [reportCount]);

  const derived = useMemo(() => {
    const maleByRange = data?.Male ?? {};
    const femaleByRange = data?.Female ?? {};
    const labels = AGE_RANGES.filter((range) => range in maleByRange || range in femaleByRange);
    const maleVisits = sumValues(maleByRange);
    const femaleVisits = sumValues(femaleByRange);
    const totalVisits = maleVisits + femaleVisits;

    return {
      femaleByRange,
      femaleShare: totalVisits ? Math.round((femaleVisits / totalVisits) * 100) : 0,
      femaleVisits,
      labels,
      maleByRange,
      maleShare: totalVisits ? Math.round((maleVisits / totalVisits) * 100) : 0,
      maleVisits,
      totalVisits,
    };
  }, [data]);

  const hasData = derived.labels.length > 0;

  const ageChart = useMemo(
    () => ({
      labels: derived.labels,
      series: [
        { name: 'Men', data: derived.labels.map((range) => derived.maleByRange[range] ?? 0) },
        { name: 'Women', data: derived.labels.map((range) => derived.femaleByRange[range] ?? 0) },
      ],
      colors: ['#4F7DF3', '#F0559B'],
    }),
    [derived]
  );

  const genderChart = useMemo(
    () => ({
      series: [
        { label: 'Women', value: derived.femaleVisits },
        { label: 'Men', value: derived.maleVisits },
      ],
      colors: ['#F0559B', '#4F7DF3'],
    }),
    [derived]
  );

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  const generateReport = async () => {
    if (isGenerating || !hasData) {
      return;
    }

    setIsGenerating(true);

    try {
      const [{ pdf }, fileSaverModule, { default: PdfReport }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('file-saver'),
        import('../PdfReport'),
      ]);

      const saveAs = fileSaverModule.saveAs ?? fileSaverModule.default;
      const reportNumber = reportCount + 1;

      const ageGroups = derived.labels.map((range) => ({
        range,
        men: derived.maleByRange[range] ?? 0,
        women: derived.femaleByRange[range] ?? 0,
      }));

      const blob = await pdf(
        <PdfReport
          maleTotal={derived.maleVisits}
          femaleTotal={derived.femaleVisits}
          totalVisits={derived.totalVisits}
          ageGroups={ageGroups}
          reportNumber={reportNumber}
        />
      ).toBlob();

      saveAs(blob, `DemogAlx-report_${reportNumber}.pdf`);
      setReportCount((count) => count + 1);
    } catch (generationError) {
      setReportError(true);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!data) {
    if (apiError) {
      return (
        <Card
          sx={{
            mt: { xs: 2, md: 4 },
            p: { xs: 4, md: 6 },
            maxWidth: 560,
            mx: 'auto',
            textAlign: 'center',
            background:
              'radial-gradient(circle at 100% 0%, rgba(240, 85, 155, 0.14), transparent 45%), radial-gradient(circle at 0% 100%, rgba(56, 189, 248, 0.14), transparent 45%), #FFFFFF',
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              mx: 'auto',
              mb: 2.5,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              color: '#FFFFFF',
              background: 'linear-gradient(135deg, #F0559B 0%, #FF7A59 100%)',
              boxShadow: '0 14px 26px -12px rgba(240, 85, 155, 0.85)',
            }}
          >
            <Iconify icon="tabler:alert-triangle" width={26} />
          </Box>

          <Typography variant="h4">Detection service is offline</Typography>

          <Typography sx={{ mt: 1.5, mx: 'auto', maxWidth: 420, color: 'text.secondary' }}>
            {apiError}
          </Typography>

          <Button
            variant="contained"
            sx={{ mt: 3.5 }}
            onClick={refresh}
            startIcon={<Iconify icon="tabler:refresh" />}
          >
            Try again
          </Button>

          <Typography variant="caption" sx={{ mt: 3, display: 'block', color: 'text.disabled' }}>
            Start the backend with: python backapi.py
          </Typography>
        </Card>
      );
    }

    return (
      <Box>
        <Skeleton
          variant="rounded"
          height={230}
          sx={{ mb: { xs: 4, md: 5 }, borderRadius: '28px', bgcolor: 'rgba(84, 40, 216, 0.14)' }}
        />

        <Grid container spacing={{ xs: 2, md: 3 }}>
          {[0, 1, 2, 3].map((item) => (
            <Grid key={item} xs={12} sm={6} lg={3}>
              <Skeleton
                variant="rounded"
                height={176}
                sx={{ borderRadius: '20px', bgcolor: 'rgba(84, 40, 216, 0.09)' }}
              />
            </Grid>
          ))}

          <Grid xs={12} md={7} lg={8}>
            <Skeleton
              variant="rounded"
              height={430}
              sx={{ borderRadius: '20px', bgcolor: 'rgba(84, 40, 216, 0.09)' }}
            />
          </Grid>

          <Grid xs={12} md={5} lg={4}>
            <Skeleton
              variant="rounded"
              height={430}
              sx={{ borderRadius: '20px', bgcolor: 'rgba(240, 85, 155, 0.09)' }}
            />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ width: 1 }}>
      {isStale && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={refresh}>
              Retry
            </Button>
          }
          sx={{
            mb: 3,
            borderRadius: '16px',
            color: '#7A4B05',
            backgroundColor: '#FFF7E6',
            border: '1px solid rgba(245, 165, 36, 0.4)',
            '& .MuiAlert-icon': { color: '#D98E0B' },
            '& .MuiAlert-action': { alignItems: 'center' },
          }}
        >
          Live updates are paused, so you’re seeing the last data received.
          {apiError ? ` (${apiError})` : ''}
        </Alert>
      )}

      {/* Hero banner */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: '24px', md: '32px' },
          p: { xs: 3, sm: 4, md: 5 },
          mb: { xs: 4, md: 5 },
          color: '#FFFFFF',
          background:
            'linear-gradient(125deg, #2F168F 0%, #5428D8 30%, #8B45DD 56%, #E34D97 80%, #FF9F43 100%)',
          boxShadow: '0 28px 64px -30px rgba(84, 40, 216, 0.8)',
          '&::before': {
            content: '""',
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            top: -160,
            right: -60,
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.28), transparent 68%)',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            width: 280,
            height: 280,
            borderRadius: '50%',
            bottom: -170,
            left: 120,
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.42), transparent 68%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            width: 240,
            height: 240,
            borderRadius: '50%',
            border: '38px solid rgba(255, 255, 255, 0.07)',
            right: { xs: -100, md: 110 },
            bottom: { xs: -120, md: -130 },
            pointerEvents: 'none',
          }}
        />

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'flex-end' }}
          justifyContent="space-between"
          spacing={3}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255, 255, 255, 0.82)', letterSpacing: '0.16em' }}
            >
              Overview
            </Typography>

            <Typography
              variant="h2"
              component="h1"
              sx={{ mt: 1.5, maxWidth: 640, color: '#FFFFFF' }}
            >
              Customer insights, at a glance
            </Typography>

            <Typography
              variant="body1"
              sx={{ mt: 1.5, maxWidth: 540, color: 'rgba(255, 255, 255, 0.86)' }}
            >
              Real-time age and gender analytics across every visit, refreshed automatically.
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{ rowGap: 2 }}
          >
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                whiteSpace: 'nowrap',
              }}
            >
              <Iconify icon="tabler:calendar" width={16} />
              <Typography variant="caption" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                {today}
              </Typography>
            </Box>

            <Button
              variant="contained"
              size="large"
              onClick={generateReport}
              disabled={isGenerating || !hasData}
              startIcon={<Iconify icon="tabler:download" width={18} />}
              sx={{
                whiteSpace: 'nowrap',
                px: 3,
                color: '#3B1FA8',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 16px 30px -16px rgba(20, 8, 60, 0.65)',
                '&:hover': { backgroundColor: '#F6F0FF', color: '#2F168F' },
                '&.Mui-disabled': {
                  color: 'rgba(59, 31, 168, 0.55)',
                  backgroundColor: 'rgba(255, 255, 255, 0.55)',
                },
              }}
            >
              {isGenerating ? 'Preparing…' : 'Download report'}
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Total visits"
            total={derived.totalVisits}
            caption="All age groups combined"
            tone="dark"
            icon={<Iconify icon="tabler:users" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Men"
            total={derived.maleVisits}
            progress={derived.maleShare}
            caption={`${derived.maleShare}% of all visits`}
            tone="blue"
            icon={<Iconify icon="tabler:gender-male" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Women"
            total={derived.femaleVisits}
            progress={derived.femaleShare}
            caption={`${derived.femaleShare}% of all visits`}
            tone="pink"
            icon={<Iconify icon="tabler:gender-female" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Reports"
            total={reportCount}
            caption="Generated on this device"
            tone="amber"
            icon={<Iconify icon="tabler:file-text" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        {hasData ? (
          <>
            <Grid xs={12} md={7} lg={8}>
              <AgeGroupVisits
                title="Visits by age group"
                subheader="Visitor distribution across age brackets"
                chart={ageChart}
                sx={{ height: 1 }}
              />
            </Grid>

            <Grid xs={12} md={5} lg={4}>
              <GenderSplit
                title="Gender split"
                subheader="Share of all detected visits"
                chart={genderChart}
                sx={{ height: 1 }}
              />
            </Grid>
          </>
        ) : (
          <Grid xs={12}>
            <Card
              sx={{
                p: { xs: 4, md: 6 },
                textAlign: 'center',
                background:
                  'radial-gradient(circle at 100% 0%, rgba(124, 92, 252, 0.16), transparent 42%), radial-gradient(circle at 0% 100%, rgba(240, 85, 155, 0.14), transparent 42%), radial-gradient(circle at 50% 120%, rgba(34, 199, 169, 0.12), transparent 40%), #FFFFFF',
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2.5,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  color: '#FFFFFF',
                  background: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
                  boxShadow: '0 14px 26px -12px rgba(84, 40, 216, 0.85)',
                }}
              >
                <Iconify icon="tabler:video" width={26} />
              </Box>

              <Typography variant="h4">No detections yet</Typography>

              <Typography sx={{ mt: 1.5, mx: 'auto', maxWidth: 420, color: 'text.secondary' }}>
                Start the webcam detection script and stand in front of the camera — visits will
                show up here within seconds.
              </Typography>
            </Card>
          </Grid>
        )}
      </Grid>

      <Snackbar
        open={reportError}
        autoHideDuration={4000}
        onClose={() => setReportError(false)}
        message="Could not generate the report. Please try again."
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
```

## File: DemogAlx/src/sections/overview/Cards.jsx
```javascript
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

export default function Cards({ title, total, caption, icon, progress, tone = 'lavender', sx, ...other }) {
  const theme = useTheme();

  const tones = {
    dark: {
      background: 'linear-gradient(135deg, #2F168F 0%, #5428D8 48%, #8B5CF6 100%)',
      border: '1px solid rgba(255, 255, 255, 0.14)',
      title: 'rgba(255, 255, 255, 0.84)',
      value: '#FFFFFF',
      caption: 'rgba(235, 230, 255, 0.92)',
      iconBg: 'rgba(255, 255, 255, 0.18)',
      iconFg: '#FFFFFF',
      iconShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.22)',
      bar: 'linear-gradient(90deg, #FFD166, #FF9F43)',
      track: 'rgba(255, 255, 255, 0.22)',
      shadow: '0 22px 44px -22px rgba(84, 40, 216, 0.75)',
      glow: 'rgba(255, 255, 255, 0.28)',
    },
    blue: {
      background: 'linear-gradient(145deg, #EEF5FF 0%, #DCEBFF 100%)',
      border: '1px solid rgba(79, 125, 243, 0.22)',
      title: '#3F5F9E',
      value: '#20386B',
      caption: '#4D6A9C',
      iconBg: 'linear-gradient(135deg, #4F7DF3 0%, #38BDF8 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(79, 125, 243, 0.8)',
      bar: 'linear-gradient(90deg, #4F7DF3, #38BDF8)',
      track: 'rgba(79, 125, 243, 0.16)',
      shadow: '0 20px 40px -26px rgba(79, 125, 243, 0.65)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    pink: {
      background: 'linear-gradient(145deg, #FFF1F7 0%, #FFE0EE 100%)',
      border: '1px solid rgba(240, 85, 155, 0.22)',
      title: '#A03B70',
      value: '#5E1A43',
      caption: '#9A5277',
      iconBg: 'linear-gradient(135deg, #F0559B 0%, #FF9F43 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(240, 85, 155, 0.8)',
      bar: 'linear-gradient(90deg, #F0559B, #FF8A5B)',
      track: 'rgba(240, 85, 155, 0.16)',
      shadow: '0 20px 40px -26px rgba(240, 85, 155, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    amber: {
      background: 'linear-gradient(145deg, #FFF8E6 0%, #FFEDC2 100%)',
      border: '1px solid rgba(245, 165, 36, 0.26)',
      title: '#9A6B12',
      value: '#4B3306',
      caption: '#8E6B2A',
      iconBg: 'linear-gradient(135deg, #F5A524 0%, #FF7A59 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(245, 165, 36, 0.8)',
      bar: 'linear-gradient(90deg, #F5A524, #FF7A59)',
      track: 'rgba(245, 165, 36, 0.2)',
      shadow: '0 20px 40px -26px rgba(245, 165, 36, 0.65)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    mint: {
      background: 'linear-gradient(145deg, #E8FBF5 0%, #D2F5EA 100%)',
      border: '1px solid rgba(34, 199, 169, 0.24)',
      title: '#237C69',
      value: '#114A3E',
      caption: '#3C8273',
      iconBg: 'linear-gradient(135deg, #16B894 0%, #22C7A9 55%, #38BDF8 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(22, 184, 148, 0.8)',
      bar: 'linear-gradient(90deg, #16B894, #38BDF8)',
      track: 'rgba(34, 199, 169, 0.18)',
      shadow: '0 20px 40px -26px rgba(34, 199, 169, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
    lavender: {
      background: 'linear-gradient(145deg, #F3EEFF 0%, #E7DEFF 100%)',
      border: '1px solid rgba(124, 92, 252, 0.24)',
      title: '#5E46A8',
      value: '#33207A',
      caption: '#6D5A9E',
      iconBg: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 100%)',
      iconFg: '#FFFFFF',
      iconShadow: '0 10px 20px -10px rgba(84, 40, 216, 0.8)',
      bar: 'linear-gradient(90deg, #5428D8, #7C5CFC)',
      track: 'rgba(124, 92, 252, 0.18)',
      shadow: '0 20px 40px -26px rgba(124, 92, 252, 0.6)',
      glow: 'rgba(255, 255, 255, 0.55)',
    },
  };

  const selected = tones[tone] ?? tones.lavender;

  return (
    <Card
      sx={{
        p: 3,
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        background: selected.background,
        border: selected.border,
        boxShadow: selected.shadow,
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: selected.shadow },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: 150,
          height: 150,
          borderRadius: '50%',
          right: -54,
          top: -64,
          background: `radial-gradient(circle, ${selected.glow}, transparent 70%)`,
          pointerEvents: 'none',
        },
        ...sx,
      }}
      {...other}
    >
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={2}
        sx={{ position: 'relative', zIndex: 1 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: selected.title, fontWeight: 600 }}>
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 1.5,
              fontFamily: theme.typography.fontSecondaryFamily,
              fontSize: { xs: 36, md: 42 },
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              color: selected.value,
            }}
          >
            {fNumber(total ?? 0)}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 42,
            height: 42,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            background: selected.iconBg,
            color: selected.iconFg,
            boxShadow: selected.iconShadow,
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Box sx={{ mt: 'auto', pt: 2.5, position: 'relative', zIndex: 1 }}>
        {typeof progress === 'number' && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              mb: 1.5,
              borderRadius: 999,
              backgroundColor: selected.track,
              '& .MuiLinearProgress-bar': { background: selected.bar, borderRadius: 999 },
            }}
          />
        )}

        <Typography variant="caption" sx={{ color: selected.caption, fontWeight: 500 }}>
          {caption}
        </Typography>
      </Box>
    </Card>
  );
}

Cards.propTypes = {
  caption: PropTypes.string,
  icon: PropTypes.node,
  progress: PropTypes.number,
  sx: PropTypes.object,
  title: PropTypes.string,
  tone: PropTypes.oneOf(['dark', 'blue', 'pink', 'amber', 'mint', 'lavender']),
  total: PropTypes.number,
};
```

## File: DemogAlx/src/sections/overview/PdfReport.jsx
```javascript
import PropTypes from 'prop-types';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

// ----------------------------------------------------------------------

const COLORS = {
  ink: '#2B2140',
  muted: '#6F678D',
  faint: '#F0EDF8',
  border: '#EAE4F5',
  purple: '#5428D8',
  violet: '#7C5CFC',
  pink: '#F0559B',
  blue: '#4F7DF3',
  sky: '#38BDF8',
  amber: '#F5A524',
  orange: '#FF9F43',
  mint: '#22C7A9',
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 28,
    paddingHorizontal: 36,
    backgroundColor: '#FFFFFF',
    fontFamily: 'Helvetica',
    color: COLORS.ink,
    flexDirection: 'column',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 6,
    backgroundColor: COLORS.purple,
  },
  brand: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1.6,
    color: COLORS.purple,
    textTransform: 'uppercase',
  },
  date: {
    fontSize: 9,
    color: COLORS.muted,
  },
  title: {
    fontSize: 27,
    fontFamily: 'Times-Roman',
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.muted,
  },
  stripe: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 16,
    marginBottom: 22,
  },
  stripeSeg: {
    flexGrow: 1,
    height: 4,
  },
  kpiRow: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  kpiCard: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 10,
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F6F2FF',
  },
  kpiCardLast: {
    marginRight: 0,
  },
  kpiCardPrimary: {
    backgroundColor: COLORS.purple,
  },
  kpiCardBlue: {
    backgroundColor: '#EAF2FF',
  },
  kpiCardPink: {
    backgroundColor: '#FFECF5',
  },
  kpiCardAmber: {
    backgroundColor: '#FFF4E1',
  },
  kpiLabel: {
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
  },
  kpiLabelLight: {
    color: '#D9CFFF',
  },
  kpiValue: {
    marginTop: 7,
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  kpiValueLight: {
    color: '#FFFFFF',
  },
  kpiValueBlue: {
    color: '#2D5CC7',
  },
  kpiValuePink: {
    color: '#C63B80',
  },
  kpiValueAmber: {
    color: '#B26A00',
  },
  kpiHint: {
    marginTop: 5,
    fontSize: 8,
    color: COLORS.muted,
  },
  kpiHintLight: {
    color: '#D9CFFF',
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  sectionNote: {
    fontSize: 8,
    color: COLORS.muted,
  },
  splitRow: {
    flexDirection: 'row',
  },
  splitItem: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 20,
  },
  splitItemLast: {
    marginRight: 0,
  },
  splitLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  splitLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  splitMeta: {
    fontSize: 8.5,
    color: COLORS.muted,
  },
  splitPercent: {
    fontFamily: 'Helvetica-Bold',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.faint,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  th: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  thRight: {
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11.5,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F1FA',
  },
  rowSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: 1.5,
    borderTopColor: '#D9CFF5',
  },
  colRange: {
    width: 54,
    paddingRight: 6,
    flexShrink: 0,
  },
  colMen: {
    width: 38,
    paddingRight: 6,
    flexShrink: 0,
  },
  colWomen: {
    width: 46,
    paddingRight: 6,
    flexShrink: 0,
  },
  colRatio: {
    width: 46,
    paddingRight: 6,
    flexShrink: 0,
  },
  colShare: {
    width: 44,
    paddingRight: 6,
    flexShrink: 0,
  },
  colTotal: {
    width: 46,
    flexShrink: 0,
  },
  barCell: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 12,
  },
  rangeCell: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  rangeCellSummary: {
    color: COLORS.purple,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.faint,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  barMen: {
    height: 8,
    backgroundColor: COLORS.blue,
  },
  barWomen: {
    height: 8,
    backgroundColor: COLORS.pink,
  },
  numCell: {
    fontSize: 9,
    color: COLORS.ink,
    textAlign: 'right',
  },
  ratioCell: {
    fontSize: 8.5,
    color: COLORS.ink,
    textAlign: 'right',
  },
  shareCell: {
    fontSize: 9,
    color: COLORS.muted,
    textAlign: 'right',
  },
  totalCell: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.purple,
    textAlign: 'right',
  },
  summaryCell: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  summaryTotal: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.purple,
  },
  emptyNote: {
    paddingVertical: 16,
    fontSize: 9,
    color: COLORS.muted,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 8,
    color: COLORS.muted,
  },
  legendHint: {
    fontSize: 8,
    color: '#8A82A8',
  },
  highlightRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  highlightCard: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.faint,
  },
  highlightCardLast: {
    marginRight: 0,
  },
  highlightCardPurple: {
    backgroundColor: '#F6F2FF',
  },
  highlightCardBlue: {
    backgroundColor: '#EAF2FF',
  },
  highlightCardPink: {
    backgroundColor: '#FFECF5',
  },
  highlightLabel: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.muted,
  },
  highlightValue: {
    marginTop: 6,
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
  },
  highlightHint: {
    marginTop: 4,
    fontSize: 8,
    color: COLORS.muted,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 8,
    color: '#8A82A8',
  },
});

const STRIPE_COLORS = [COLORS.purple, COLORS.violet, COLORS.pink, COLORS.amber, COLORS.mint];

function formatRatio(primary, secondary) {
  if (!primary && !secondary) {
    return '—';
  }

  if (!secondary) {
    return `${primary} : 0`;
  }

  const value = primary / secondary;
  return `${value >= 10 ? value.toFixed(0) : value.toFixed(2)} : 1`;
}

function formatShare(value, total) {
  if (!total) {
    return '0.0%';
  }

  return `${((value / total) * 100).toFixed(1)}%`;
}

const PdfReport = ({
  maleTotal = 0,
  femaleTotal = 0,
  totalVisits,
  ageGroups = [],
  reportNumber = 1,
}) => {
  const total = totalVisits ?? maleTotal + femaleTotal;
  const maleShare = total ? Math.round((maleTotal / total) * 100) : 0;
  const femaleShare = total ? 100 - maleShare : 0;
  const genderRatio = formatRatio(maleTotal, femaleTotal);

  const visitGroups = ageGroups
    .map((group) => {
      const rowTotal = group.men + group.women;
      let ratioValue = 0;
      if (group.women > 0) {
        ratioValue = group.men / group.women;
      } else if (group.men > 0) {
        ratioValue = Infinity;
      }
      return { ...group, rowTotal, ratioValue };
    })
    .filter((group) => group.rowTotal > 0);

  const largestGroup = visitGroups.reduce(
    (largest, group) => (!largest || group.rowTotal > largest.rowTotal ? group : largest),
    null
  );

  const highestRatioGroup = visitGroups.reduce(
    (highest, group) => (!highest || group.ratioValue > highest.ratioValue ? group : highest),
    null
  );

  const generatedAt = new Date().toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const renderBar = (menWidth, womenWidth) => (
    <View style={styles.barTrack}>
      {menWidth > 0 && <View style={[styles.barMen, { width: `${menWidth}%` }]} />}
      {womenWidth > 0 && <View style={[styles.barWomen, { width: `${womenWidth}%` }]} />}
    </View>
  );

  return (
    <Document title={`DemogAlx Customer Insights Report #${reportNumber}`} author="DemogAlx">
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
            <Text style={styles.brand}>DemogAlx</Text>
          </View>

          <Text style={styles.date}>{generatedAt}</Text>
        </View>

        <Text style={styles.title}>Customer Insights Report</Text>
        <Text style={styles.subtitle}>Age &amp; gender analytics snapshot for detected visits</Text>

        <View style={styles.stripe}>
          {STRIPE_COLORS.map((color) => (
            <View key={color} style={[styles.stripeSeg, { backgroundColor: color }]} />
          ))}
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, styles.kpiCardPrimary]}>
            <Text style={[styles.kpiLabel, styles.kpiLabelLight]}>Total visits</Text>
            <Text style={[styles.kpiValue, styles.kpiValueLight]}>{total}</Text>
            <Text style={[styles.kpiHint, styles.kpiHintLight]}>All age groups combined</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardBlue]}>
            <Text style={[styles.kpiLabel, { color: '#3F5F9E' }]}>Men</Text>
            <Text style={[styles.kpiValue, styles.kpiValueBlue]}>{maleTotal}</Text>
            <Text style={styles.kpiHint}>{maleShare}% of all visits</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardPink]}>
            <Text style={[styles.kpiLabel, { color: '#A03B70' }]}>Women</Text>
            <Text style={[styles.kpiValue, styles.kpiValuePink]}>{femaleTotal}</Text>
            <Text style={styles.kpiHint}>{femaleShare}% of all visits</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardAmber, styles.kpiCardLast]}>
            <Text style={[styles.kpiLabel, { color: '#9A6412' }]}>Men : Women</Text>
            <Text style={[styles.kpiValue, styles.kpiValueAmber]}>{genderRatio}</Text>
            <Text style={styles.kpiHint}>Men per woman</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gender split</Text>
            <Text style={styles.sectionNote}>Men : Women ratio · {genderRatio}</Text>
          </View>

          <View style={styles.splitRow}>
            <View style={styles.splitItem}>
              <View style={styles.splitLabelRow}>
                <Text style={styles.splitLabel}>Men</Text>
                <Text style={styles.splitMeta}>
                  <Text style={[styles.splitPercent, { color: COLORS.blue }]}>{maleShare}%</Text> ·{' '}
                  {maleTotal} visits
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${maleShare}%`, backgroundColor: COLORS.blue },
                  ]}
                />
              </View>
            </View>

            <View style={[styles.splitItem, styles.splitItemLast]}>
              <View style={styles.splitLabelRow}>
                <Text style={styles.splitLabel}>Women</Text>
                <Text style={styles.splitMeta}>
                  <Text style={[styles.splitPercent, { color: COLORS.pink }]}>
                    {femaleShare}%
                  </Text>{' '}
                  · {femaleTotal} visits
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${femaleShare}%`, backgroundColor: COLORS.pink },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Visits by age group</Text>
            <Text style={styles.sectionNote}>M : W = men per woman · Share = % of all visits</Text>
          </View>

          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colRange]}>Age group</Text>
            <Text style={[styles.th, styles.barCell]}>Gender mix</Text>
            <Text style={[styles.th, styles.thRight, styles.colMen]}>Men</Text>
            <Text style={[styles.th, styles.thRight, styles.colWomen]}>Women</Text>
            <Text style={[styles.th, styles.thRight, styles.colRatio]}>M : W</Text>
            <Text style={[styles.th, styles.thRight, styles.colShare]}>Share</Text>
            <Text style={[styles.th, styles.thRight, styles.colTotal]}>Total</Text>
          </View>

          {ageGroups.map((group) => {
            const rowTotal = group.men + group.women;
            const menWidth = rowTotal ? (group.men / rowTotal) * 100 : 0;
            const womenWidth = rowTotal ? (group.women / rowTotal) * 100 : 0;

            return (
              <View key={group.range} style={styles.row}>
                <Text style={[styles.rangeCell, styles.colRange]}>{group.range}</Text>

                <View style={styles.barCell}>{renderBar(menWidth, womenWidth)}</View>

                <Text style={[styles.numCell, styles.colMen]}>{group.men}</Text>
                <Text style={[styles.numCell, styles.colWomen]}>{group.women}</Text>
                <Text style={[styles.ratioCell, styles.colRatio]}>
                  {formatRatio(group.men, group.women)}
                </Text>
                <Text style={[styles.shareCell, styles.colShare]}>
                  {formatShare(rowTotal, total)}
                </Text>
                <Text style={[styles.totalCell, styles.colTotal]}>{rowTotal}</Text>
              </View>
            );
          })}

          {ageGroups.length === 0 && (
            <Text style={styles.emptyNote}>No visits recorded yet.</Text>
          )}

          {ageGroups.length > 0 && (
            <View style={styles.rowSummary}>
              <Text style={[styles.rangeCell, styles.rangeCellSummary, styles.colRange]}>
                All ages
              </Text>

              <View style={styles.barCell}>{renderBar(maleShare, femaleShare)}</View>

              <Text style={[styles.numCell, styles.summaryCell, styles.colMen]}>{maleTotal}</Text>
              <Text style={[styles.numCell, styles.summaryCell, styles.colWomen]}>
                {femaleTotal}
              </Text>
              <Text style={[styles.ratioCell, styles.summaryCell, styles.colRatio]}>
                {genderRatio}
              </Text>
              <Text style={[styles.shareCell, styles.summaryCell, styles.colShare]}>
                {total ? '100.0%' : '0.0%'}
              </Text>
              <Text style={[styles.totalCell, styles.summaryTotal, styles.colTotal]}>{total}</Text>
            </View>
          )}

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.blue }]} />
              <Text style={styles.legendText}>Men</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.pink }]} />
              <Text style={styles.legendText}>Women</Text>
            </View>

            <Text style={styles.legendHint}>
              Percentages are rounded; ratios are expressed per woman.
            </Text>
          </View>
        </View>

        {largestGroup && highestRatioGroup && (
          <View style={[styles.section, { marginBottom: 0 }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Key takeaways</Text>
              <Text style={styles.sectionNote}>Standout ratios from current visits</Text>
            </View>

            <View style={styles.highlightRow}>
              <View style={[styles.highlightCard, styles.highlightCardPurple]}>
                <Text style={styles.highlightLabel}>Largest age group</Text>
                <Text style={[styles.highlightValue, { color: COLORS.purple }]}>
                  {largestGroup.range}
                </Text>
                <Text style={styles.highlightHint}>
                  {largestGroup.rowTotal} visits · {formatShare(largestGroup.rowTotal, total)} of
                  all visits
                </Text>
              </View>

              <View style={[styles.highlightCard, styles.highlightCardBlue]}>
                <Text style={styles.highlightLabel}>Highest men : women</Text>
                <Text style={[styles.highlightValue, { color: '#2D5CC7' }]}>
                  {highestRatioGroup.range}
                </Text>
                <Text style={styles.highlightHint}>
                  {highestRatioGroup.women === 0
                    ? `${highestRatioGroup.men} men, no women recorded`
                    : `${formatRatio(highestRatioGroup.men, highestRatioGroup.women)} men per woman`}
                </Text>
              </View>

              <View style={[styles.highlightCard, styles.highlightCardPink, styles.highlightCardLast]}>
                <Text style={styles.highlightLabel}>Overall balance</Text>
                <Text style={[styles.highlightValue, { color: '#C63B80' }]}>{genderRatio}</Text>
                <Text style={styles.highlightHint}>
                  Men {maleShare}% · Women {femaleShare}%
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>DemogAlx · Customer Insights Report</Text>
          <Text style={styles.footerText}>Report #{reportNumber} · Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
};

PdfReport.propTypes = {
  ageGroups: PropTypes.arrayOf(
    PropTypes.shape({
      men: PropTypes.number,
      range: PropTypes.string,
      women: PropTypes.number,
    })
  ),
  femaleTotal: PropTypes.number,
  maleTotal: PropTypes.number,
  reportNumber: PropTypes.number,
  totalVisits: PropTypes.number,
};

export default PdfReport;
```

## File: DemogAlx/src/theme/custom-shadows.js
```javascript
import { alpha } from '@mui/material/styles';

import { grey, common, primary } from './palette';

// ----------------------------------------------------------------------

export function customShadows() {
  return {
    z1: `0 1px 2px 0 ${alpha(grey[900], 0.04)}`,
    z4: `0 2px 6px -1px ${alpha(grey[900], 0.06)}`,
    z8: `0 4px 12px -2px ${alpha(grey[900], 0.07)}`,
    z12: `0 8px 20px -6px ${alpha(grey[900], 0.08)}`,
    z16: `0 12px 28px -10px ${alpha(grey[900], 0.1)}`,
    z20: `0 16px 36px -14px ${alpha(grey[900], 0.12)}`,
    z24: `0 20px 44px -18px ${alpha(grey[900], 0.14)}`,
    //
    card: `0 2px 4px 0 ${alpha(grey[900], 0.04)}, 0 22px 48px -26px ${alpha(primary.main, 0.38)}`,
    dropdown: `0 12px 32px -10px ${alpha(grey[900], 0.18)}, 0 10px 24px -16px ${alpha(primary.main, 0.35)}`,
    dialog: `0 24px 64px -16px ${alpha(common.black, 0.28)}`,
    //
    primary: `0 12px 26px -12px ${alpha(primary.main, 0.6)}`,
  };
}
```

## File: DemogAlx/src/theme/index.jsx
```javascript
import { useMemo } from 'react';
import PropTypes from 'prop-types';

import CssBaseline from '@mui/material/CssBaseline';
import { createTheme, ThemeProvider as MUIThemeProvider } from '@mui/material/styles';

import { palette } from './palette';
import { shadows } from './shadows';
import { overrides } from './overrides';
import { typography } from './typography';
import { customShadows } from './custom-shadows';

// ----------------------------------------------------------------------

export default function ThemeProvider({ children }) {
  const theme = useMemo(() => {
    const base = createTheme({
      palette: palette(),
      typography,
      shadows: shadows(),
      customShadows: customShadows(),
      shape: { borderRadius: 12 },
    });

    return createTheme(base, { components: overrides(base) });
  }, []);

  return (
    <MUIThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MUIThemeProvider>
  );
}

ThemeProvider.propTypes = {
  children: PropTypes.node,
};
```

## File: DemogAlx/src/theme/overrides.js
```javascript
import { alpha } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';

import { meshBackground } from './palette';

// ----------------------------------------------------------------------

export function overrides(theme) {
  const { palette } = theme;

  return {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        html: {
          margin: 0,
          padding: 0,
          width: '100%',
          height: '100%',
          WebkitOverflowScrolling: 'touch',
        },
        body: {
          margin: 0,
          padding: 0,
          width: '100%',
          minHeight: '100vh',
          colorScheme: 'light',
          color: palette.text.primary,
          backgroundColor: palette.background.default,
          backgroundImage: meshBackground,
          backgroundAttachment: 'fixed',
          overflowX: 'hidden',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '#root': {
          width: '100%',
          minHeight: '100vh',
        },
        '*::-webkit-scrollbar': {
          width: 10,
          height: 10,
        },
        '*::-webkit-scrollbar-thumb': {
          borderRadius: 999,
          backgroundColor: alpha(palette.primary.main, 0.28),
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: alpha(palette.primary.main, 0.45),
        },
        '*::-webkit-scrollbar-track': {
          backgroundColor: 'transparent',
        },
        '::selection': {
          backgroundColor: alpha(palette.primary.main, 0.2),
          color: palette.text.primary,
        },
        input: {
          '&[type=number]': {
            MozAppearance: 'textfield',
            '&::-webkit-outer-spin-button': {
              margin: 0,
              WebkitAppearance: 'none',
            },
            '&::-webkit-inner-spin-button': {
              margin: 0,
              WebkitAppearance: 'none',
            },
          },
        },
        img: {
          maxWidth: '100%',
          display: 'inline-block',
          verticalAlign: 'bottom',
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: 'inherit',
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: palette.background.paper,
          boxShadow: 'none',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(palette.grey[900], 0.45),
        },
        invisible: {
          background: 'transparent',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: 999,
          fontWeight: theme.typography.fontWeightSemiBold,
          paddingInline: theme.spacing(2.5),
          textTransform: 'none',
        },
        sizeLarge: {
          minHeight: 46,
          paddingInline: theme.spacing(3),
        },
        containedPrimary: {
          color: palette.primary.contrastText,
          background: 'linear-gradient(135deg, #5428D8 0%, #7B4DEB 50%, #E34D97 100%)',
          boxShadow: `0 12px 26px -14px ${alpha(palette.primary.main, 0.85)}`,
          '&:hover': {
            background: 'linear-gradient(135deg, #4020B0 0%, #6438D9 50%, #C93C84 100%)',
            boxShadow: `0 14px 28px -14px ${alpha(palette.primary.main, 0.9)}`,
          },
          '&.Mui-disabled': {
            color: palette.grey[600],
            background: palette.grey[200],
            boxShadow: 'none',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #E34D97 0%, #FF9F43 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #BD3277 0%, #E8852E 100%)',
          },
        },
        outlined: {
          borderColor: alpha(palette.primary.main, 0.24),
          color: palette.text.primary,
          '&:hover': {
            borderColor: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.06),
          },
        },
        text: {
          color: palette.text.secondary,
          '&:hover': {
            color: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.06),
          },
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          position: 'relative',
          zIndex: 0,
          border: `1px solid ${alpha(palette.primary.main, 0.1)}`,
          borderRadius: 20,
          backgroundColor: palette.background.paper,
          backgroundImage: 'none',
          boxShadow: theme.customShadows.card,
        },
      },
    },
    MuiCardHeader: {
      defaultProps: {
        titleTypographyProps: { variant: 'h6' },
        subheaderTypographyProps: { variant: 'body2' },
      },
      styleOverrides: {
        root: {
          padding: theme.spacing(3, 3, 0),
        },
        subheader: {
          marginTop: theme.spacing(0.5),
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: theme.typography.fontWeightSemiBold,
          backgroundColor: alpha(palette.primary.main, 0.09),
          color: palette.primary.dark,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: palette.divider,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          border: 'none',
          backgroundImage: 'none',
          backgroundColor: palette.background.paper,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          color: palette.text.secondary,
          '&:hover': {
            color: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.08),
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          backgroundColor: palette.grey[200],
        },
        bar: {
          borderRadius: 999,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          marginInline: theme.spacing(1),
          ...theme.typography.body2,
          '&:hover': {
            backgroundColor: alpha(palette.primary.main, 0.07),
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          [`& .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: palette.grey[300],
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.light,
          },
          '&.Mui-focused': {
            backgroundColor: palette.background.paper,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.main,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          border: `1px solid ${alpha(palette.primary.main, 0.12)}`,
          boxShadow: theme.customShadows.dropdown,
          overflow: 'hidden',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${palette.divider}`,
        },
        head: {
          color: palette.text.secondary,
          backgroundColor: 'transparent',
          borderBottom: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          padding: theme.spacing(0.75, 1.25),
          borderRadius: 8,
          fontSize: 12,
          fontWeight: theme.typography.fontWeightMedium,
          backgroundColor: '#2B2140',
        },
        arrow: {
          color: '#2B2140',
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        paragraph: {
          marginBottom: theme.spacing(2),
        },
        gutterBottom: {
          marginBottom: theme.spacing(1),
        },
      },
    },
  };
}
```

## File: DemogAlx/src/theme/palette.js
```javascript
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

// SETUP COLORS

export const accents = {
  violet: '#7C5CFC',
  purple: '#5428D8',
  pink: '#F0559B',
  rose: '#FF8FB1',
  blue: '#4F7DF3',
  sky: '#38BDF8',
  mint: '#22C7A9',
  amber: '#F5A524',
  orange: '#FF9F43',
  coral: '#FF7A59',
};

export const grey = {
  0: '#FFFFFF',
  100: '#F8F6FD',
  200: '#F0EDF8',
  300: '#E4E0F0',
  400: '#C9C4DD',
  500: '#9992B3',
  600: '#6F678D',
  700: '#524877',
  800: '#3E355C',
  900: '#2B2140',
};

export const primary = {
  lighter: '#F1EAFF',
  light: '#BDA8FF',
  main: '#5428D8',
  dark: '#4020B0',
  darker: '#2B1578',
  contrastText: '#FFFFFF',
};

export const secondary = {
  lighter: '#FFEAF4',
  light: '#FFB6D5',
  main: '#E34D97',
  dark: '#BD3277',
  darker: '#8C2358',
  contrastText: '#FFFFFF',
};

export const info = {
  lighter: '#E8F4FF',
  light: '#A9D8FF',
  main: '#3B82F6',
  dark: '#2563C9',
  darker: '#1A4793',
  contrastText: '#FFFFFF',
};

export const success = {
  lighter: '#E0FAF2',
  light: '#9BEDD7',
  main: '#16B894',
  dark: '#0E8A70',
  darker: '#0A5E4C',
  contrastText: '#FFFFFF',
};

export const warning = {
  lighter: '#FFF4DB',
  light: '#FFD98A',
  main: '#F5A524',
  dark: '#C7810D',
  darker: '#8A5908',
  contrastText: '#FFFFFF',
};

export const error = {
  lighter: '#FDE8EC',
  light: '#F7B4C2',
  main: '#E5484D',
  dark: '#C0353A',
  darker: '#8B2428',
  contrastText: '#FFFFFF',
};

export const common = {
  black: '#000000',
  white: '#FFFFFF',
};

// Layered pastel mesh used by the page background and hero panels.
export const meshBackground = [
  'radial-gradient(at 8% 6%, rgba(124, 92, 252, 0.28) 0px, transparent 42%)',
  'radial-gradient(at 94% 4%, rgba(56, 189, 248, 0.26) 0px, transparent 40%)',
  'radial-gradient(at 90% 86%, rgba(240, 85, 155, 0.24) 0px, transparent 44%)',
  'radial-gradient(at 10% 92%, rgba(34, 199, 169, 0.26) 0px, transparent 42%)',
  'radial-gradient(at 52% 48%, rgba(255, 159, 67, 0.14) 0px, transparent 46%)',
  'linear-gradient(180deg, #F8F4FF 0%, #F2F8FF 48%, #FFF5FA 100%)',
].join(', ');

export const action = {
  hover: alpha(grey[900], 0.04),
  selected: alpha(primary.main, 0.1),
  disabled: alpha(grey[900], 0.3),
  disabledBackground: alpha(grey[900], 0.08),
  focus: alpha(primary.main, 0.16),
  hoverOpacity: 0.04,
  disabledOpacity: 0.38,
};

const base = {
  primary,
  secondary,
  info,
  success,
  warning,
  error,
  grey,
  common,
  divider: '#EAE4F5',
  action,
};

// ----------------------------------------------------------------------

export function palette() {
  return {
    ...base,
    mode: 'light',
    text: {
      primary: grey[900],
      secondary: grey[600],
      disabled: grey[500],
    },
    background: {
      paper: '#FFFFFF',
      default: '#F7F3FF',
      neutral: grey[100],
    },
    action: {
      ...base.action,
      active: grey[700],
    },
  };
}
```

## File: DemogAlx/src/theme/typography.js
```javascript
// ----------------------------------------------------------------------

export function pxToRem(value) {
  return `${value / 16}rem`;
}

export function responsiveFontSizes({ sm, md, lg }) {
  return {
    '@media (min-width:600px)': {
      fontSize: pxToRem(sm),
    },
    '@media (min-width:900px)': {
      fontSize: pxToRem(md),
    },
    '@media (min-width:1200px)': {
      fontSize: pxToRem(lg),
    },
  };
}

export const primaryFont = '"Inter", "Helvetica Neue", Arial, sans-serif';
export const secondaryFont = '"Source Serif 4", Georgia, "Times New Roman", serif';

// ----------------------------------------------------------------------

export const typography = {
  fontFamily: primaryFont,
  fontSecondaryFamily: secondaryFont,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,
  h1: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.05,
    fontSize: pxToRem(40),
    letterSpacing: '-0.02em',
    ...responsiveFontSizes({ sm: 48, md: 54, lg: 60 }),
  },
  h2: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.1,
    fontSize: pxToRem(32),
    letterSpacing: '-0.02em',
    ...responsiveFontSizes({ sm: 38, md: 42, lg: 46 }),
  },
  h3: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.15,
    fontSize: pxToRem(28),
    letterSpacing: '-0.015em',
    ...responsiveFontSizes({ sm: 32, md: 34, lg: 38 }),
  },
  h4: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.2,
    fontSize: pxToRem(24),
    letterSpacing: '-0.015em',
    ...responsiveFontSizes({ sm: 26, md: 28, lg: 30 }),
  },
  h5: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(18),
    letterSpacing: '-0.01em',
  },
  h6: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(16),
    letterSpacing: '-0.005em',
  },
  subtitle1: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(14),
  },
  body1: {
    lineHeight: 1.6,
    fontSize: pxToRem(16),
  },
  body2: {
    lineHeight: 1.6,
    fontSize: pxToRem(14),
  },
  caption: {
    lineHeight: 1.5,
    fontSize: pxToRem(12),
  },
  overline: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(11),
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  button: {
    fontWeight: 600,
    lineHeight: 24 / 14,
    fontSize: pxToRem(14),
    letterSpacing: 0,
    textTransform: 'none',
  },
};
```

## File: DemogAlx/src/utils/format-number.js
```javascript
const numberFormatter = new Intl.NumberFormat('en-US');

// ----------------------------------------------------------------------

export function fNumber(number) {
  const numericValue = Number(number);
  return Number.isFinite(numericValue) ? numberFormatter.format(numericValue) : '0';
}
```

## File: DemogAlx/src/apiService.js
```javascript
import axios from 'axios';

// ----------------------------------------------------------------------

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const fetchAggregatedPredictions = async ({ signal } = {}) => {
  try {
    const response = await api.get('/predictions/aggregated', { signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      throw error;
    }

    if (error.response) {
      const message =
        error.response.data?.error || `Request failed with status ${error.response.status}`;
      throw new Error(message);
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error('The detection service took too long to respond');
    }

    throw new Error('Unable to reach the detection service');
  }
};
```

## File: DemogAlx/src/app.jsx
```javascript
/* eslint-disable perfectionist/sort-imports */
import 'src/app.css';

import ErrorBoundary from 'src/components/error-boundary';

import Router from 'src/routes/sections';
import ThemeProvider from 'src/theme';

// ----------------------------------------------------------------------

export default function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <Router />
      </ErrorBoundary>
    </ThemeProvider>
  );
}
```

## File: DemogAlx/src/main.jsx
```javascript
import ReactDOM from 'react-dom/client';
import { Suspense, StrictMode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import { AuthProvider } from 'src/auth';

import PageLoader from 'src/components/page-loader';

import App from './app';

// ----------------------------------------------------------------------

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <App />
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
```

## File: DemogAlx/index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="theme-color" content="#5428D8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="manifest" href="/manifest.json" />

    <!-- Favicon -->
    <link rel="icon" href="/favicon/favicon.ico" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png" />

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&display=swap"
      rel="stylesheet"
    />

    <title>DemogAlx — Customer Analytics</title>
    <meta
      name="description"
      content="DemogAlx — real-time age and gender detection analytics for your store, powered by TensorFlow and React."
    />
    <meta name="keywords" content="DemogAlx,age detection,gender detection,analytics,dashboard" />
    <meta name="author" content="DemogAlx" />
  </head>

  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## File: DemogAlx/package.json
```json
{
  "name": "demogalx",
  "description": "DemogAlx — real-time age and gender analytics dashboard",
  "author": "DemogAlx",
  "license": "MIT",
  "version": "1.8.0",
  "private": false,
  "scripts": {
    "dev": "vite",
    "start": "vite preview",
    "build": "vite build",
    "lint": "eslint \"src/**/*.{js,jsx,ts,tsx}\"",
    "lint:fix": "eslint --fix \"src/**/*.{js,jsx,ts,tsx}\"",
    "prettier": "prettier --write \"src/**/*.{js,jsx,ts,tsx}\"",
    "rm:all": "rm -rf node_modules .next out dist build",
    "re:start": "yarn rm:all && yarn install && yarn dev",
    "re:build": "yarn rm:all && yarn install && yarn build",
    "re:build-npm": "npm run rm:all && npm install && npm run build",
    "dev:host": "vite --host",
    "vite:start": "vite",
    "vite:build": "vite build"
  },
  "dependencies": {
    "@emotion/react": "^11.11.1",
    "@emotion/styled": "^11.11.0",
    "@iconify/react": "^4.1.1",
    "@mui/material": "^5.14.12",
    "@react-pdf/renderer": "^3.4.4",
    "apexcharts": "^3.43.0",
    "axios": "^1.7.2",
    "file-saver": "^2.0.5",
    "lodash": "^4.17.21",
    "prop-types": "^15.8.1",
    "react": "^18.2.0",
    "react-apexcharts": "^1.4.1",
    "react-dom": "^18.2.0",
    "react-helmet-async": "^1.3.0",
    "react-router-dom": "^6.16.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react-swc": "^3.4.0",
    "eslint": "^8.51.0",
    "eslint-config-airbnb": "^19.0.4",
    "eslint-config-prettier": "^9.0.0",
    "eslint-import-resolver-alias": "^1.1.2",
    "eslint-plugin-import": "^2.28.1",
    "eslint-plugin-jsx-a11y": "^6.7.1",
    "eslint-plugin-perfectionist": "^2.1.0",
    "eslint-plugin-prettier": "^5.0.0",
    "eslint-plugin-react": "^7.33.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-unused-imports": "^3.0.0",
    "prettier": "^3.0.3",
    "vite": "^4.4.11",
    "vite-plugin-checker": "^0.6.2"
  }
}
```

## File: DemogAlx/vercel.json
```json
{
  "rewrites": [
    {
      "source": "/((?!assets/|api/).*)",
      "destination": "/index.html"
    }
  ]
}
```

## File: DemogAlx/vite.config.js
```javascript
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import checker from 'vite-plugin-checker';

// ----------------------------------------------------------------------

const srcDir = fileURLToPath(new URL('./src', import.meta.url));
const nodeModulesDir = fileURLToPath(new URL('./node_modules', import.meta.url));
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000';

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    ...(command === 'serve'
      ? [
          checker({
            overlay: false,
            eslint: {
              lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
            },
          }),
        ]
      : []),
  ],
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.join(nodeModulesDir, '$1'),
      },
      {
        find: /^src\/(.+)$/,
        replacement: `${srcDir}/$1`,
      },
    ],
  },
  server: {
    port: 3030,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 3030,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined;
          }
          if (id.includes('@mui') || id.includes('@emotion')) {
            return 'mui';
          }
          if (id.includes('apexcharts')) {
            return 'charts';
          }
          if (id.includes('@react-pdf') || id.includes('pdfkit')) {
            return 'pdf';
          }
          return 'vendor';
        },
      },
    },
  },
}));
```

## File: setup_project.py
```python
"""
DemogAlx - Automatic Setup Script
==================================
This script sets up the entire backend and frontend automatically.
Just run: python setup_project.py
"""

import os
import platform
import subprocess
import sys

# ──────────────────────────────────────────────
#  CONFIGURATION
# ──────────────────────────────────────────────
REQUIRED_IMPORTS = [
    "flask",
    "flask_cors",
    "flask_limiter",
    "tensorflow",
    "cv2",
    "numpy",
    "werkzeug",
]
IMPORT_CHECK = "import " + ", ".join(REQUIRED_IMPORTS)

VENV_DIR = ".venv"
BACKEND_DIR = "age_gen_detect"
FRONTEND_DIR = "DemogAlx"
MODEL_FILE = "age_gender_detection_model.h5"
REQUIREMENTS_FILE = os.path.join(BACKEND_DIR, "requirements.txt")
SEED_SCRIPT = os.path.join(BACKEND_DIR, "seed_users.py")

# ──────────────────────────────────────────────


def print_header(text):
    print("\n" + "=" * 55)
    print(f"  {text}")
    print("=" * 55)


def print_step(step_num, text):
    print(f"\n  [{step_num}] {text}")


def print_success(text):
    print(f"  ✓ {text}")


def print_error(text):
    print(f"\n  ✗ ERROR: {text}")


def check_python_version():
    """Make sure Python version is compatible with TensorFlow (3.9 - 3.12)"""
    major = sys.version_info.major
    minor = sys.version_info.minor

    print(f"      Python version: {major}.{minor}.{sys.version_info.micro}")

    if major != 3 or minor < 9 or minor > 12:
        print_error(f"Python {major}.{minor} is NOT compatible with TensorFlow!")
        print()
        print("  TensorFlow requires Python 3.9, 3.10, 3.11, or 3.12")
        print()
        print("  Please install Python 3.11 from:")
        print("  https://www.python.org/downloads/release/python-3119/")
        print()
        print("  IMPORTANT: During installation, check the box that says")
        print('  "Add Python to PATH"')
        print()
        input("  Press Enter to exit...")
        sys.exit(1)

    print_success(f"Python {major}.{minor} is compatible!")


def check_model_file():
    """Verify the trained Keras model is present before setup continues."""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(script_dir, MODEL_FILE)

    if not os.path.exists(model_path):
        print_error(f"Model file not found: {MODEL_FILE}")
        print("      Place the trained model in the project root, then run setup again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success(f"Found {MODEL_FILE}")


def get_venv_python():
    """Get the path to the Python executable inside the venv"""
    if platform.system() == "Windows":
        return os.path.join(VENV_DIR, "Scripts", "python.exe")
    return os.path.join(VENV_DIR, "bin", "python")


def create_venv():
    """Create a virtual environment in the project root"""
    venv_path = VENV_DIR

    if os.path.exists(venv_path):
        print_success("Virtual environment already exists, skipping creation.")
        return

    print("      Creating virtual environment...")
    result = subprocess.run(
        [sys.executable, "-m", "venv", venv_path],
        capture_output=True,
        text=True,
    )

    if result.returncode != 0:
        print_error("Failed to create virtual environment!")
        print(f"      {result.stderr}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Virtual environment created!")


def install_packages():
    """Install all pinned Python packages into the venv using python -m pip"""
    venv_python = get_venv_python()

    if not os.path.exists(REQUIREMENTS_FILE):
        print_error(f"Requirements file not found: {REQUIREMENTS_FILE}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print("      Upgrading pip...")
    subprocess.run(
        [venv_python, "-m", "pip", "install", "--upgrade", "pip"],
        capture_output=True,
        text=True,
    )

    check = subprocess.run(
        [venv_python, "-c", IMPORT_CHECK],
        capture_output=True,
        text=True,
    )

    if check.returncode == 0:
        print_success("All Python packages are already installed, skipping.")
        return

    print("      Installing pinned packages (this will take a few minutes)...")
    print("      Please wait, TensorFlow is a large download (~500 MB)...\n")

    result = subprocess.run(
        [venv_python, "-m", "pip", "install", "-r", REQUIREMENTS_FILE],
        text=True,
    )

    if result.returncode != 0:
        print_error("Some Python packages failed to install!")
        print("      Try running this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    verify = subprocess.run(
        [venv_python, "-c", IMPORT_CHECK],
        capture_output=True,
        text=True,
    )

    if verify.returncode != 0:
        print_error("Packages installed, but required imports still failed:")
        print(f"      {verify.stderr.strip()}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("All Python packages installed successfully!")


def seed_demo_user():
    """Create or update the demo login using the seed script."""
    print("      Seeding the demo login account...")
    result = subprocess.run(
        [get_venv_python(), SEED_SCRIPT],
        cwd=BACKEND_DIR,
        text=True,
    )

    if result.returncode != 0:
        print_error("Could not seed the demo user!")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Demo user ready!")


def install_frontend():
    """Install frontend npm packages (npm ci when package-lock.json exists)"""
    if os.path.exists(os.path.join(FRONTEND_DIR, "node_modules")):
        print_success("Frontend packages already installed, skipping.")
        return

    npm_cmd = "npm.cmd" if platform.system() == "Windows" else "npm"
    check = subprocess.run(
        [npm_cmd, "--version"],
        capture_output=True,
        text=True,
        shell=False,
    )

    if check.returncode != 0:
        print_error("Node.js/npm is NOT installed!")
        print()
        print("  Please install Node.js from: https://nodejs.org/")
        print("  Then run this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    has_lockfile = os.path.exists(os.path.join(FRONTEND_DIR, "package-lock.json"))
    install_command = [npm_cmd, "ci" if has_lockfile else "install", "--no-audit", "--no-fund"]

    print(f"      npm version: {check.stdout.strip()}")
    print(f"      Installing frontend packages with npm {'ci' if has_lockfile else 'install'}...")

    result = subprocess.run(
        install_command,
        cwd=FRONTEND_DIR,
        text=True,
    )

    if result.returncode != 0:
        print_error("Frontend package installation failed!")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Frontend packages installed!")


def print_run_instructions():
    """Print how to run the project after setup"""
    is_windows = platform.system() == "Windows"

    if is_windows:
        activate_cmd = r".venv\Scripts\activate"
    else:
        activate_cmd = "source .venv/bin/activate"

    print_header("SETUP COMPLETE!")
    print(
        f"""
  Demo login: admin@demogalx.local / DemogAlx#2026
  (Override before seeding with DEMOGALX_ADMIN_EMAIL / DEMOGALX_ADMIN_PASSWORD.)

  To run the project, open 3 terminals:

  TERMINAL 1 (Backend API):
    {activate_cmd}
    cd age_gen_detect
    python backapi.py

  TERMINAL 2 (Webcam Detection):
    {activate_cmd}
    cd age_gen_detect
    python p1.py

  TERMINAL 3 (Frontend Dashboard):

    cd DemogAlx
    npm run dev

  Then open http://localhost:3030 in your browser.
"""
    )


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)

    print_header("DEMOGALX - AUTOMATIC SETUP")
    print("\n  This will set up everything you need to run the project.")
    print("  Please wait, this may take a few minutes on first run.\n")

    print_step(1, "Checking Python version...")
    check_python_version()

    print_step(2, "Checking for the trained model...")
    check_model_file()

    print_step(3, "Setting up Python virtual environment...")
    create_venv()

    print_step(4, "Installing pinned Python packages...")
    install_packages()

    print_step(5, "Seeding the demo user...")
    seed_demo_user()

    print_step(6, "Installing frontend packages...")
    install_frontend()

    print_run_instructions()

    input("  Press Enter to close this window...")


if __name__ == "__main__":
    main()
```
