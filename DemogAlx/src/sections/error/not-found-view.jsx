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
