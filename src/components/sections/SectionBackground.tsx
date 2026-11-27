/**
 * Renders a section's background band — solid colour, gradient or image — so
 * the home reads as distinct bands as you scroll. All three are config-driven;
 * an image band gets a subtle scrim so foreground text keeps its contrast.
 */
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import type { SectionBackground as SectionBackgroundType } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';

/** Parse "#aaa,#bbb,#ccc" -> ["#aaa","#bbb","#ccc"]; guarantees >= 2 stops. */
export function parseGradient(value: string): [string, string, ...string[]] {
  const stops = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (stops.length >= 2) {
    return stops as [string, string, ...string[]];
  }
  const only = stops[0] ?? '#000000';
  return [only, only];
}

export interface SectionBackgroundProps {
  background: SectionBackgroundType;
  style?: ViewStyle;
  children: React.ReactNode;
}

export function SectionBackground({
  background,
  style,
  children,
}: SectionBackgroundProps): React.ReactElement {
  const theme = useTheme();

  if (background.kind === 'gradient') {
    return (
      <LinearGradient
        colors={parseGradient(background.value)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={style}
      >
        {children}
      </LinearGradient>
    );
  }

  if (background.kind === 'image') {
    return (
      <View style={[{ backgroundColor: theme.colors.primary }, style]}>
        <Image
          source={{ uri: background.value }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
          accessibilityIgnoresInvertColors
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]} />
        {children}
      </View>
    );
  }

  // Solid colour. Read into a local first so the style literal never contains a
  // `.value` member expression (see the reanimated note in babel.config.js).
  const solid = background.value;
  return <View style={[{ backgroundColor: solid }, style]}>{children}</View>;
}
