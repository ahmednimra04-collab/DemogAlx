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
