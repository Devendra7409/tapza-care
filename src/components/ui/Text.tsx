/**
 * Themed text primitive.
 *
 * All typography goes through here so sizes come from the theme scale and
 * colours come from the config palette — never hard-coded in a screen. OS font
 * scaling is respected (capped so very large settings don't break layout).
 */
import React from 'react';
import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import type { FontSize } from '@/theme/tokens';

type Variant = keyof FontSize;
type Weight = 'regular' | 'medium' | 'semibold' | 'bold';
type Tone = 'primary' | 'secondary' | 'onPrimary' | 'accent' | 'inherit';

export interface AppTextProps extends RNTextProps {
  variant?: Variant;
  weight?: Weight;
  tone?: Tone;
  color?: string;
}

export function Text({
  variant = 'body',
  weight = 'regular',
  tone = 'primary',
  color,
  style,
  children,
  maxFontSizeMultiplier = 1.6,
  ...rest
}: AppTextProps): React.ReactElement {
  const theme = useTheme();

  const toneColor: Record<Tone, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    onPrimary: theme.colors.onPrimary,
    accent: theme.colors.accent,
    inherit: theme.colors.textPrimary,
  };

  return (
    <RNText
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        {
          fontSize: theme.fontSize[variant],
          fontWeight: theme.fontWeight[weight],
          color: color ?? toneColor[tone],
          lineHeight: theme.fontSize[variant] * theme.lineHeight.normal,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

export const textStyles = StyleSheet.create({});
