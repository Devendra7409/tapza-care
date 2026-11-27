import React from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export interface CardProps extends ViewProps {
  padded?: boolean;
  style?: ViewStyle;
}

export function Card({
  padded = true,
  style,
  children,
  ...rest
}: CardProps): React.ReactElement {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.lg,
          padding: padded ? theme.spacing.lg : 0,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.divider,
        },
        theme.elevation.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}
