import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import { Icon, addCollection } from '@iconify/react/offline';

import Box from '@mui/material/Box';

import tablerIcons from './tabler-icons.json';

// ----------------------------------------------------------------------

addCollection(tablerIcons);

const Iconify = forwardRef(({ icon, width = 20, sx, ...other }, ref) => (
  <Box
    ref={ref}
    component={Icon}
    className="component-iconify"
    icon={icon}
    sx={{ width, height: width, ...sx }}
    {...other}
  />
));

Iconify.propTypes = {
  icon: PropTypes.oneOfType([PropTypes.element, PropTypes.string]),
  sx: PropTypes.object,
  width: PropTypes.number,
};

export default Iconify;
