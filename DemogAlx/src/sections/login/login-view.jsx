import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

export default function LoginView() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Sample users array with multiple users using email addresses
  const users = [
    { email: 'admin@example.com', password: 'admin', displayName: 'Admin' },
    { email: 'user1@example.com', password: 'password1', displayName: 'User1' },
    { email: 'waleed@example.com', password: 'waleed72', displayName: 'Waleed' },
  ];

  const handleInputChange = (event) => {
    setCredentials({ ...credentials, [event.target.name]: event.target.value });
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateEmail(credentials.email)) {
      setEmailError('Invalid email format');
    } else {
      setEmailError('');
    }

    const matchedUser = users.find((u) => u.email === credentials.email);

    if (matchedUser && matchedUser.password !== credentials.password) {
      setPasswordError('Invalid password');
    } else {
      setPasswordError('');
    }

    if (matchedUser && matchedUser.password === credentials.password) {
      localStorage.setItem(
        'auth',
        JSON.stringify({ displayName: matchedUser.displayName, email: matchedUser.email })
      );
      router.push('/');
    } else if (!matchedUser) {
      setEmailError('Email not found');
    }
  };

  return (
    <Box
      sx={{
        minHeight: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ px: { xs: 3, md: 5 }, py: 4 }}>
        <Logo />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 3,
          pb: 10,
        }}
      >
        <Box sx={{ width: 1, maxWidth: 380 }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            Welcome back
          </Typography>

          <Typography variant="h2" sx={{ mt: 1.5 }}>
            Sign in to DemogAlx
          </Typography>

          <Typography variant="body2" sx={{ mt: 1.5, mb: 4.5, color: 'text.secondary' }}>
            Enter your details to access the customer analytics dashboard.
          </Typography>

          <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
            <TextField
              name="email"
              value={credentials.email}
              label="Email address"
              error={!!emailError}
              helperText={emailError}
              onChange={handleInputChange}
            />

            <TextField
              name="password"
              label="Password"
              value={credentials.password}
              type={showPassword ? 'text' : 'password'}
              error={!!passwordError}
              helperText={passwordError}
              onChange={handleInputChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <Iconify icon={showPassword ? 'tabler:eye-off' : 'tabler:eye'} width={20} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <LoadingButton fullWidth size="large" type="submit" variant="contained">
              Sign in
            </LoadingButton>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
