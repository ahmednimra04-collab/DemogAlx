import { alpha } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';

import { meshBackground } from './palette';

// ----------------------------------------------------------------------

export function overrides(theme) {
  const { palette } = theme;

  return {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        html: {
          margin: 0,
          padding: 0,
          width: '100%',
          height: '100%',
          WebkitOverflowScrolling: 'touch',
        },
        body: {
          margin: 0,
          padding: 0,
          width: '100%',
          minHeight: '100vh',
          colorScheme: 'light',
          color: palette.text.primary,
          backgroundColor: palette.background.default,
          backgroundImage: meshBackground,
          backgroundAttachment: 'fixed',
          overflowX: 'hidden',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '#root': {
          width: '100%',
          minHeight: '100vh',
        },
        '*::-webkit-scrollbar': {
          width: 10,
          height: 10,
        },
        '*::-webkit-scrollbar-thumb': {
          borderRadius: 999,
          backgroundColor: alpha(palette.primary.main, 0.28),
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: alpha(palette.primary.main, 0.45),
        },
        '*::-webkit-scrollbar-track': {
          backgroundColor: 'transparent',
        },
        '::selection': {
          backgroundColor: alpha(palette.primary.main, 0.2),
          color: palette.text.primary,
        },
        input: {
          '&[type=number]': {
            MozAppearance: 'textfield',
            '&::-webkit-outer-spin-button': {
              margin: 0,
              WebkitAppearance: 'none',
            },
            '&::-webkit-inner-spin-button': {
              margin: 0,
              WebkitAppearance: 'none',
            },
          },
        },
        img: {
          maxWidth: '100%',
          display: 'inline-block',
          verticalAlign: 'bottom',
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: 'inherit',
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: palette.background.paper,
          boxShadow: 'none',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(palette.grey[900], 0.45),
        },
        invisible: {
          background: 'transparent',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: 999,
          fontWeight: theme.typography.fontWeightSemiBold,
          paddingInline: theme.spacing(2.5),
          textTransform: 'none',
        },
        sizeLarge: {
          minHeight: 46,
          paddingInline: theme.spacing(3),
        },
        containedPrimary: {
          color: palette.primary.contrastText,
          background: 'linear-gradient(135deg, #5428D8 0%, #7B4DEB 50%, #E34D97 100%)',
          boxShadow: `0 12px 26px -14px ${alpha(palette.primary.main, 0.85)}`,
          '&:hover': {
            background: 'linear-gradient(135deg, #4020B0 0%, #6438D9 50%, #C93C84 100%)',
            boxShadow: `0 14px 28px -14px ${alpha(palette.primary.main, 0.9)}`,
          },
          '&.Mui-disabled': {
            color: palette.grey[600],
            background: palette.grey[200],
            boxShadow: 'none',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #E34D97 0%, #FF9F43 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #BD3277 0%, #E8852E 100%)',
          },
        },
        outlined: {
          borderColor: alpha(palette.primary.main, 0.24),
          color: palette.text.primary,
          '&:hover': {
            borderColor: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.06),
          },
        },
        text: {
          color: palette.text.secondary,
          '&:hover': {
            color: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.06),
          },
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          position: 'relative',
          zIndex: 0,
          border: `1px solid ${alpha(palette.primary.main, 0.1)}`,
          borderRadius: 20,
          backgroundColor: palette.background.paper,
          backgroundImage: 'none',
          boxShadow: theme.customShadows.card,
        },
      },
    },
    MuiCardHeader: {
      defaultProps: {
        titleTypographyProps: { variant: 'h6' },
        subheaderTypographyProps: { variant: 'body2' },
      },
      styleOverrides: {
        root: {
          padding: theme.spacing(3, 3, 0),
        },
        subheader: {
          marginTop: theme.spacing(0.5),
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: theme.typography.fontWeightSemiBold,
          backgroundColor: alpha(palette.primary.main, 0.09),
          color: palette.primary.dark,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: palette.divider,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          border: 'none',
          backgroundImage: 'none',
          backgroundColor: palette.background.paper,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          color: palette.text.secondary,
          '&:hover': {
            color: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.08),
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          backgroundColor: palette.grey[200],
        },
        bar: {
          borderRadius: 999,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          marginInline: theme.spacing(1),
          ...theme.typography.body2,
          '&:hover': {
            backgroundColor: alpha(palette.primary.main, 0.07),
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          [`& .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: palette.grey[300],
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.light,
          },
          '&.Mui-focused': {
            backgroundColor: palette.background.paper,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.main,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          border: `1px solid ${alpha(palette.primary.main, 0.12)}`,
          boxShadow: theme.customShadows.dropdown,
          overflow: 'hidden',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${palette.divider}`,
        },
        head: {
          color: palette.text.secondary,
          backgroundColor: 'transparent',
          borderBottom: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          padding: theme.spacing(0.75, 1.25),
          borderRadius: 8,
          fontSize: 12,
          fontWeight: theme.typography.fontWeightMedium,
          backgroundColor: '#2B2140',
        },
        arrow: {
          color: '#2B2140',
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        paragraph: {
          marginBottom: theme.spacing(2),
        },
        gutterBottom: {
          marginBottom: theme.spacing(1),
        },
      },
    },
  };
}
