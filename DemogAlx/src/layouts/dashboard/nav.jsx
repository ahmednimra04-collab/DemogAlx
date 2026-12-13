import { useEffect } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { account } from 'src/_mock/account';

import Logo from 'src/components/logo';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

const NAV_LINKS = [{ title: 'Dashboard', path: '/', icon: 'tabler:layout-dashboard' }];

export default function Nav({ openNav, onCloseNav }) {
  const pathname = usePathname();

  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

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
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Logo />

        <IconButton onClick={onCloseNav} aria-label="Close navigation" sx={{ mr: -1 }}>
          <Iconify icon="tabler:x" width={20} />
        </IconButton>
      </Stack>

      <Stack component="nav" spacing={0.5} sx={{ mt: 5 }}>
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
                px: 1.5,
                py: 1.25,
                borderRadius: 1.5,
                textDecoration: 'none',
                color: active ? 'primary.main' : 'text.secondary',
                backgroundColor: active ? alpha('#5428D8', 0.06) : 'transparent',
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                '&:hover': { backgroundColor: 'grey.100', color: 'text.primary' },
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
            width: 36,
            height: 36,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            backgroundColor: 'grey.900',
            color: 'common.white',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {account.displayName.charAt(0).toUpperCase()}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {account.displayName}
          </Typography>

          <Typography variant="caption" noWrap sx={{ display: 'block', color: 'text.secondary' }}>
            {account.email}
          </Typography>
        </Box>
      </Stack>

      <Stack
        component={RouterLink}
        href="/login"
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          mt: 2,
          px: 1.5,
          py: 1.25,
          borderRadius: 1.5,
          color: 'text.secondary',
          textDecoration: 'none',
          fontSize: 14,
          fontWeight: 500,
          '&:hover': { backgroundColor: 'grey.100', color: 'text.primary' },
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
