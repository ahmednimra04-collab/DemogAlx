import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

// SETUP COLORS

export const accents = {
  violet: '#7C5CFC',
  purple: '#5428D8',
  pink: '#F0559B',
  rose: '#FF8FB1',
  blue: '#4F7DF3',
  sky: '#38BDF8',
  mint: '#22C7A9',
  amber: '#F5A524',
  orange: '#FF9F43',
  coral: '#FF7A59',
};

export const grey = {
  0: '#FFFFFF',
  100: '#F8F6FD',
  200: '#F0EDF8',
  300: '#E4E0F0',
  400: '#C9C4DD',
  500: '#9992B3',
  600: '#6F678D',
  700: '#524877',
  800: '#3E355C',
  900: '#2B2140',
};

export const primary = {
  lighter: '#F1EAFF',
  light: '#BDA8FF',
  main: '#5428D8',
  dark: '#4020B0',
  darker: '#2B1578',
  contrastText: '#FFFFFF',
};

export const secondary = {
  lighter: '#FFEAF4',
  light: '#FFB6D5',
  main: '#E34D97',
  dark: '#BD3277',
  darker: '#8C2358',
  contrastText: '#FFFFFF',
};

export const info = {
  lighter: '#E8F4FF',
  light: '#A9D8FF',
  main: '#3B82F6',
  dark: '#2563C9',
  darker: '#1A4793',
  contrastText: '#FFFFFF',
};

export const success = {
  lighter: '#E0FAF2',
  light: '#9BEDD7',
  main: '#16B894',
  dark: '#0E8A70',
  darker: '#0A5E4C',
  contrastText: '#FFFFFF',
};

export const warning = {
  lighter: '#FFF4DB',
  light: '#FFD98A',
  main: '#F5A524',
  dark: '#C7810D',
  darker: '#8A5908',
  contrastText: '#FFFFFF',
};

export const error = {
  lighter: '#FDE8EC',
  light: '#F7B4C2',
  main: '#E5484D',
  dark: '#C0353A',
  darker: '#8B2428',
  contrastText: '#FFFFFF',
};

export const common = {
  black: '#000000',
  white: '#FFFFFF',
};

// Layered pastel mesh used by the page background and hero panels.
export const meshBackground = [
  'radial-gradient(at 8% 6%, rgba(124, 92, 252, 0.28) 0px, transparent 42%)',
  'radial-gradient(at 94% 4%, rgba(56, 189, 248, 0.26) 0px, transparent 40%)',
  'radial-gradient(at 90% 86%, rgba(240, 85, 155, 0.24) 0px, transparent 44%)',
  'radial-gradient(at 10% 92%, rgba(34, 199, 169, 0.26) 0px, transparent 42%)',
  'radial-gradient(at 52% 48%, rgba(255, 159, 67, 0.14) 0px, transparent 46%)',
  'linear-gradient(180deg, #F8F4FF 0%, #F2F8FF 48%, #FFF5FA 100%)',
].join(', ');

export const action = {
  hover: alpha(grey[900], 0.04),
  selected: alpha(primary.main, 0.1),
  disabled: alpha(grey[900], 0.3),
  disabledBackground: alpha(grey[900], 0.08),
  focus: alpha(primary.main, 0.16),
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
  divider: '#EAE4F5',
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
      default: '#F7F3FF',
      neutral: grey[100],
    },
    action: {
      ...base.action,
      active: grey[700],
    },
  };
}
