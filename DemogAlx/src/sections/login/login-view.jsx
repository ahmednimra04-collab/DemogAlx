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
              size={64}
              wordmarkSx={{
                fontSize: 28,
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
