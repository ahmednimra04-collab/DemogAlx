import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

// SETUP COLORS

export const grey = {
  0: '#FFFFFF',
  100: '#FAFAFB',
  200: '#F4F4F6',
  300: '#E9E9EE',
  400: '#D5D5DD',
  500: '#A3A3AE',
  600: '#6B6B7D',
  700: '#4F4F5C',
  800: '#3A3A44',
  900: '#2F2F2F',
};

export const primary = {
  lighter: '#F0EBFD',
  light: '#B9A6F2',
  main: '#5428D8',
  dark: '#4320B8',
  darker: '#2E1573',
  contrastText: '#FFFFFF',
};

export const secondary = {
  lighter: '#FBEEF4',
  light: '#EFC4D9',
  main: '#C9649A',
  dark: '#A34277',
  darker: '#7A2C56',
  contrastText: '#FFFFFF',
};

export const info = {
  lighter: '#EEEBFB',
  light: '#C7BCF0',
  main: '#6A5ACD',
  dark: '#4A3FA0',
  darker: '#322A70',
  contrastText: '#FFFFFF',
};

export const success = {
  lighter: '#E4F3EC',
  light: '#A9D9C4',
  main: '#2E9E7B',
  dark: '#1F7A5E',
  darker: '#145441',
  contrastText: '#FFFFFF',
};

export const warning = {
  lighter: '#FBF1DF',
  light: '#EFD3A0',
  main: '#B07D2B',
  dark: '#8A5F1D',
  darker: '#5E400F',
  contrastText: '#FFFFFF',
};

export const error = {
  lighter: '#FBECEC',
  light: '#E7B4B4',
  main: '#C24B4B',
  dark: '#9B3636',
  darker: '#6E2424',
  contrastText: '#FFFFFF',
};

export const common = {
  black: '#000000',
  white: '#FFFFFF',
};

export const action = {
  hover: alpha(grey[900], 0.04),
  selected: alpha(grey[900], 0.08),
  disabled: alpha(grey[900], 0.3),
  disabledBackground: alpha(grey[900], 0.08),
  focus: alpha(primary.main, 0.12),
  hoverOpacity: 0.04,
  disabledOpacity: 0.38,
};

const base = {
  primary,
  secondary,
  info,
  success,
  warning,
  error,
  grey,
  common,
  divider: '#ECECF1',
  action,
};

// ----------------------------------------------------------------------

export function palette() {
  return {
    ...base,
    mode: 'light',
    text: {
      primary: grey[900],
      secondary: grey[600],
      disabled: grey[500],
    },
    background: {
      paper: '#FFFFFF',
      default: '#FFFFFF',
      neutral: grey[100],
    },
    action: {
      ...base.action,
      active: grey[700],
    },
  };
}
