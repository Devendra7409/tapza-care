/**
 * Theme context.
 *
 * The colour palette is derived from the active `LayoutConfig.theme`, so
 * swapping configs (normal <-> festival) re-themes every screen with no code
 * change. Non-colour tokens (spacing, radii, type) are static and merged in.
 *
 * `isDark` is derived from the config background's luminance, which lets a
 * festival or admin config drive dark mode purely through colours (bonus:
 * "Dark mode driven by the config").
 */
import React, { createContext, useContext, useMemo } from 'react';

import type { ThemeColors } from '@/config/types';

import {
  spacing,
  radius,
  fontSize,
  fontWeight,
  lineHeight,
  elevation,
  MIN_TAP_TARGET,
} from './tokens';

export interface Theme {
  colors: ThemeColors & {
    /** Translucent overlays derived from the palette for scrims, dividers. */
    divider: string;
    scrim: string;
    onPrimary: string;
  };
  spacing: typeof spacing;
  radius: typeof radius;
  fontSize: typeof fontSize;
  fontWeight: typeof fontWeight;
  lineHeight: typeof lineHeight;
  elevation: typeof elevation;
  minTapTarget: number;
  isDark: boolean;
}

/** Relative luminance of a hex colour, per WCAG, used to pick on-colours. */
export function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Pick black or white text for best contrast on a given background. */
export function onColorFor(hex: string): string {
  return luminance(hex) > 0.5 ? '#0B1A17' : '#FFFFFF';
}

function buildTheme(colors: ThemeColors): Theme {
  const isDark = luminance(colors.background) < 0.4;
  return {
    colors: {
      ...colors,
      divider: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(11,26,23,0.08)',
      scrim: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(11,26,23,0.35)',
      onPrimary: onColorFor(colors.primary),
    },
    spacing,
    radius,
    fontSize,
    fontWeight,
    lineHeight,
    elevation,
    minTapTarget: MIN_TAP_TARGET,
    isDark,
  };
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({
  colors,
  children,
}: {
  colors: ThemeColors;
  children: React.ReactNode;
}): React.ReactElement {
  const theme = useMemo(() => buildTheme(colors), [colors]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return theme;
}
