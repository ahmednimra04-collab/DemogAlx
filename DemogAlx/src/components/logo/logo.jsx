import { forwardRef } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

import logoImage from 'src/assets/demogalx-logo.jpeg';

// ----------------------------------------------------------------------

const Logo = forwardRef(
  ({ disabledLink = false, size = 40, sx, wordmarkSx, ...other }, ref) => {
    const logo = (
      <Box
        ref={ref}
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1.25,
          textDecoration: 'none',
          ...sx,
        }}
        {...other}
      >
        <Box
          component="span"
          sx={{
            width: size,
            height: size,
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderRadius: `${Math.round(size * 0.26)}px`,
            backgroundColor: '#FFFFFF',
            border: '1px solid rgba(31, 22, 68, 0.08)',
            boxShadow: '0 6px 14px -8px rgba(31, 22, 68, 0.35)',
          }}
        >
          <Box
            component="img"
            src={logoImage}
            alt="DemogAlx logo"
            draggable={false}
            sx={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit: 'contain',
            }}
          />
        </Box>

        <Box
          component="span"
          sx={{
            fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 1,
            background: 'linear-gradient(120deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
            ...wordmarkSx,
          }}
        >
          DemogAlx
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
        sx={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
        aria-label="DemogAlx home"
      >
        {logo}
      </Box>
    );
  }
);

Logo.propTypes = {
  disabledLink: PropTypes.bool,
  size: PropTypes.number,
  sx: PropTypes.object,
  wordmarkSx: PropTypes.object,
};

export default Logo;
