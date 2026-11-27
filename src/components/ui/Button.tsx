import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  accessibilityHint,
}: ButtonProps): React.ReactElement {
  const theme = useTheme();

  const bg: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: theme.colors.primary,
    secondary: theme.colors.surface,
    ghost: 'transparent',
  };
  const fg: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: theme.colors.onPrimary,
    secondary: theme.colors.textPrimary,
    ghost: theme.colors.primary,
  };

  const isInactive = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isInactive}
      haptic={!isInactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      style={{
        backgroundColor: bg[variant],
        borderRadius: theme.radius.lg,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        opacity: isInactive ? 0.6 : 1,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
        borderWidth: variant === 'secondary' ? StyleSheet.hairlineWidth : 0,
        borderColor: theme.colors.divider,
      }}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={fg[variant]} />
        ) : (
          <>
            {icon ? <Icon name={icon} size={20} color={fg[variant]} /> : null}
            <Text variant="callout" weight="semibold" color={fg[variant]}>
              {label}
            </Text>
          </>
        )}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
