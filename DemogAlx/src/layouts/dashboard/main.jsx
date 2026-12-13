import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { HEADER, CONTENT } from './config-layout';

// ----------------------------------------------------------------------

export default function Main({ children, sx, ...other }) {
  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        minWidth: 0,
        minHeight: 1,
        display: 'flex',
        flexDirection: 'column',
        pt: { xs: `${HEADER.H_MOBILE + 40}px`, md: `${HEADER.H_DESKTOP + 56}px` },
        pb: { xs: 6, md: 10 },
        px: { xs: `${CONTENT.PX_MOBILE}px`, md: `${CONTENT.PX_DESKTOP}px` },
        ...sx,
      }}
      {...other}
    >
      <Box sx={{ width: 1, maxWidth: CONTENT.MAX_WIDTH, mx: 'auto' }}>{children}</Box>
    </Box>
  );
}

Main.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};
