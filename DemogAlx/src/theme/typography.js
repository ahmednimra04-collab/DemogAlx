// ----------------------------------------------------------------------

export function remToPx(value) {
  return Math.round(parseFloat(value) * 16);
}

export function pxToRem(value) {
  return `${value / 16}rem`;
}

export function responsiveFontSizes({ sm, md, lg }) {
  return {
    '@media (min-width:600px)': {
      fontSize: pxToRem(sm),
    },
    '@media (min-width:900px)': {
      fontSize: pxToRem(md),
    },
    '@media (min-width:1200px)': {
      fontSize: pxToRem(lg),
    },
  };
}

export const primaryFont = '"Inter", "Helvetica Neue", Arial, sans-serif';
export const secondaryFont = '"Source Serif 4", Georgia, "Times New Roman", serif';

// ----------------------------------------------------------------------

export const typography = {
  fontFamily: primaryFont,
  fontSecondaryFamily: secondaryFont,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,
  h1: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.05,
    fontSize: pxToRem(40),
    letterSpacing: '-0.02em',
    ...responsiveFontSizes({ sm: 48, md: 54, lg: 60 }),
  },
  h2: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.1,
    fontSize: pxToRem(32),
    letterSpacing: '-0.02em',
    ...responsiveFontSizes({ sm: 38, md: 42, lg: 46 }),
  },
  h3: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.15,
    fontSize: pxToRem(28),
    letterSpacing: '-0.015em',
    ...responsiveFontSizes({ sm: 32, md: 34, lg: 38 }),
  },
  h4: {
    fontFamily: secondaryFont,
    fontWeight: 500,
    lineHeight: 1.2,
    fontSize: pxToRem(24),
    letterSpacing: '-0.015em',
    ...responsiveFontSizes({ sm: 26, md: 28, lg: 30 }),
  },
  h5: {
    fontWeight: 600,
    lineHeight: 1.4,
    fontSize: pxToRem(18),
    letterSpacing: '-0.01em',
  },
  h6: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(16),
    letterSpacing: '-0.005em',
  },
  subtitle1: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 1.45,
    fontSize: pxToRem(14),
  },
  body1: {
    lineHeight: 1.6,
    fontSize: pxToRem(16),
  },
  body2: {
    lineHeight: 1.6,
    fontSize: pxToRem(14),
  },
  caption: {
    lineHeight: 1.5,
    fontSize: pxToRem(12),
  },
  overline: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(11),
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  button: {
    fontWeight: 600,
    lineHeight: 24 / 14,
    fontSize: pxToRem(14),
    letterSpacing: 0,
    textTransform: 'none',
  },
};
