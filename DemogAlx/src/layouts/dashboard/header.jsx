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
