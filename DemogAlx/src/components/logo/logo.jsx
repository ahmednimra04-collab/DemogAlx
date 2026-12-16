import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

const Logo = forwardRef(({ disabledLink = false, sx, ...other }, ref) => {
  const logo = (
    <Box
      ref={ref}
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        fontSize: 21,
        fontWeight: 800,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        textDecoration: 'none',
        background: 'linear-gradient(120deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        color: 'transparent',
        ...sx,
      }}
      {...other}
    >
      DemogAlx
    </Box>
  );

  if (disabledLink) {
    return logo;
  }

  return (
    <Box
      component={RouterLink}
      href="/"
      sx={{ display: 'inline-flex', textDecoration: 'none' }}
      aria-label="DemogAlx home"
    >
      {logo}
    </Box>
  );
});

Logo.propTypes = {
  disabledLink: PropTypes.bool,
  sx: PropTypes.object,
};

export default Logo;
