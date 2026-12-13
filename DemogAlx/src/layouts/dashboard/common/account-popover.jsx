import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Popover from '@mui/material/Popover';
import Divider from '@mui/material/Divider';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { account } from 'src/_mock/account';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function AccountPopover() {
  const [open, setOpen] = useState(null);

  const handleOpen = (event) => {
    setOpen(event.currentTarget);
  };

  const handleClose = () => {
    setOpen(null);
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
          '&:hover': { backgroundColor: 'grey.100' },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 34,
              height: 34,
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

          <Typography
            variant="body2"
            sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600, color: 'text.primary' }}
          >
            {account.displayName}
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
            width: 240,
          },
        }}
      >
        <Box sx={{ px: 2.5, py: 2 }}>
          <Typography variant="subtitle2" noWrap>
            {account.displayName}
          </Typography>

          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {account.email}
          </Typography>
        </Box>

        <Divider />

        <Stack
          component={RouterLink}
          href="/login"
          direction="row"
          alignItems="center"
          spacing={1}
          onClick={handleClose}
          sx={{
            m: 1,
            px: 1.5,
            py: 1.25,
            borderRadius: 1,
            color: 'text.secondary',
            textDecoration: 'none',
            fontSize: 14,
            fontWeight: 500,
            '&:hover': { backgroundColor: 'grey.100', color: 'text.primary' },
          }}
        >
          <Iconify icon="tabler:logout" width={18} />
          Sign out
        </Stack>
      </Popover>
    </>
  );
}
