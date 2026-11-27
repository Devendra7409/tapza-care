/**
 * Icon.
 *
 * Config carries *semantic* icon names ("stethoscope", "pill", "home"). We map
 * them to a MaterialCommunityIcons glyph here, with a safe fallback, so an
 * unknown icon name from config renders a neutral dot instead of crashing.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';

import { useTheme } from '@/theme/ThemeProvider';

type MCIName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const ICON_MAP: Record<string, MCIName> = {
  // tabs / actions
  home: 'home-variant',
  calendar: 'calendar-month',
  'calendar-plus': 'calendar-plus',
  'file-text': 'file-document-outline',
  user: 'account',
  users: 'account-group',
  bell: 'bell-outline',
  // categories
  stethoscope: 'stethoscope',
  flask: 'flask-outline',
  pill: 'pill',
  syringe: 'needle',
  tooth: 'tooth-outline',
  eye: 'eye-outline',
  tent: 'tent',
  // misc
  check: 'check-bold',
  close: 'close',
  chevron: 'chevron-right',
  heart: 'heart-pulse',
  settings: 'cog-outline',
  globe: 'web',
  sun: 'white-balance-sunny',
  moon: 'weather-night',
  'alert': 'alert-circle-outline',
  'wifi-off': 'wifi-off',
  clock: 'clock-outline',
};

export interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color }: IconProps): React.ReactElement {
  const theme = useTheme();
  const glyph = ICON_MAP[name] ?? 'circle-small';
  return (
    <MaterialCommunityIcons
      name={glyph}
      size={size}
      color={color ?? theme.colors.textPrimary}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
