/**
 * Non-colour design tokens.
 *
 * Spacing, radii and type sizes live here so components never hard-code pixel
 * values. Colours are *not* here — they come from the remote config at runtime
 * (see `ThemeProvider`). This split is the whole point: an admin re-themes the
 * app by changing config colours, while the rhythm of the layout stays stable.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/**
 * Type scale in *unscaled* points. Components pass these through
 * `allowFontScaling` so OS font scaling is respected (accessibility basics).
 */
export const fontSize = {
  caption: 12,
  footnote: 13,
  body: 15,
  callout: 17,
  title: 20,
  heading: 24,
  display: 30,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
} as const;

/** Minimum interactive target — accessibility requires at least 44pt. */
export const MIN_TAP_TARGET = 44;

export const elevation = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sheet: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
} as const;

export type Spacing = typeof spacing;
export type Radius = typeof radius;
export type FontSize = typeof fontSize;
