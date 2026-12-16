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
