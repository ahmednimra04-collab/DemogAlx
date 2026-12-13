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

import Searchbar from './common/searchbar';
import { HEADER, CONTENT } from './config-layout';
import AccountPopover from './common/account-popover';

// ----------------------------------------------------------------------

const NAV_LINKS = [{ title: 'Dashboard', path: '/' }];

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
        borderColor: 'divider',
        backgroundColor: 'background.paper',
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
          <Stack component="nav" direction="row" spacing={4} sx={{ justifySelf: 'center' }}>
            {NAV_LINKS.map((item) => {
              const active = item.path === pathname;

              return (
                <Box
                  key={item.path}
                  component={RouterLink}
                  href={item.path}
                  sx={{
                    py: 1,
                    fontSize: 14,
                    fontWeight: active ? 600 : 500,
                    color: active ? 'primary.main' : 'text.secondary',
                    textDecoration: 'none',
                    transition: 'color 120ms ease',
                    '&:hover': { color: 'text.primary' },
                  }}
                >
                  {item.title}
                </Box>
              );
            })}
          </Stack>
        )}

        <Stack
          direction="row"
          alignItems="center"
          spacing={{ xs: 1, md: 2 }}
          sx={{ justifySelf: 'end' }}
        >
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Searchbar />
          </Box>

          <AccountPopover />
        </Stack>
      </Box>
    </AppBar>
  );
}

Header.propTypes = {
  onOpenNav: PropTypes.func,
};
