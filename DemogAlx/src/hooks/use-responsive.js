import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// ----------------------------------------------------------------------

export function useResponsive(query, start, end) {
  const theme = useTheme();

  let mediaQuery;

  if (query === 'up') {
    mediaQuery = theme.breakpoints.up(start);
  } else if (query === 'down') {
    mediaQuery = theme.breakpoints.down(start);
  } else if (query === 'between') {
    mediaQuery = theme.breakpoints.between(start, end);
  } else {
    mediaQuery = theme.breakpoints.only(start);
  }

  return useMediaQuery(mediaQuery);
}
