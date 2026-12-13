import { alpha } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';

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
          height: '100%',
          colorScheme: 'light',
          backgroundColor: palette.background.default,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '#root': {
          width: '100%',
          height: '100%',
        },
        '*::-webkit-scrollbar': {
          width: 8,
          height: 8,
        },
        '*::-webkit-scrollbar-thumb': {
          borderRadius: 8,
          backgroundColor: alpha(palette.grey[500], 0.32),
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: alpha(palette.grey[500], 0.5),
        },
        '*::-webkit-scrollbar-track': {
          backgroundColor: 'transparent',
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
          backgroundColor: alpha(palette.grey[900], 0.4),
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
          backgroundColor: palette.primary.main,
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: palette.primary.dark,
            boxShadow: 'none',
          },
        },
        containedSecondary: {
          backgroundColor: palette.secondary.main,
          '&:hover': {
            backgroundColor: palette.secondary.dark,
          },
        },
        outlined: {
          borderColor: palette.grey[300],
          color: palette.text.primary,
          '&:hover': {
            borderColor: palette.grey[400],
            backgroundColor: palette.grey[100],
          },
        },
        text: {
          color: palette.text.secondary,
          '&:hover': {
            color: palette.primary.main,
            backgroundColor: alpha(palette.primary.main, 0.04),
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
          border: `1px solid ${palette.divider}`,
          borderRadius: 16,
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
          fontWeight: theme.typography.fontWeightMedium,
          backgroundColor: palette.grey[100],
          color: palette.text.secondary,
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
          borderRadius: 8,
          color: palette.text.secondary,
          '&:hover': {
            color: palette.text.primary,
            backgroundColor: palette.grey[100],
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
          borderRadius: 6,
          marginInline: theme.spacing(1),
          ...theme.typography.body2,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: palette.background.paper,
          [`& .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: palette.grey[300],
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.grey[400],
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: palette.primary.main,
            borderWidth: 1,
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
          borderRadius: 12,
          border: `1px solid ${palette.divider}`,
          boxShadow: theme.customShadows.dropdown,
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
          borderRadius: 6,
          fontSize: 12,
          fontWeight: theme.typography.fontWeightMedium,
          backgroundColor: palette.grey[900],
        },
        arrow: {
          color: palette.grey[900],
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
