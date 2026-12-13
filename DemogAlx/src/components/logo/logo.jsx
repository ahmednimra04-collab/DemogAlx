import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

const Logo = forwardRef(({ disabledLink = false, sx, ...other }, ref) => {
  const theme = useTheme();

  const logo = (
    <Box
      ref={ref}
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        color: theme.palette.text.primary,
        fontFamily: theme.typography.fontFamily,
        fontSize: 19,
        fontWeight: 700,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        textDecoration: 'none',
        ...sx,
      }}
      {...other}
    >
      Demog
      <Box component="span" sx={{ color: theme.palette.primary.main, ml: '1px' }}>
        Alx
      </Box>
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
