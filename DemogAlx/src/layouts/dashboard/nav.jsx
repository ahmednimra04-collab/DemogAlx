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
