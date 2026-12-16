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
