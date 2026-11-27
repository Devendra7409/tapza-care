/**
 * Home header that shrinks as you scroll: the title scales down, the subtitle
 * fades, and a surface + hairline fade in so it reads as a pinned bar once the
 * hero has scrolled past. Everything interpolates from the shared scroll offset.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

const COLLAPSE = 120; // px of scroll over which the header collapses

export interface HomeHeaderProps {
  scrollY: SharedValue<number>;
  title: string;
  subtitle: string;
  isStale?: boolean;
  staleLabel?: string;
  onAdminPress: () => void;
}

export function HomeHeader({
  scrollY,
  title,
  subtitle,
  isStale,
  staleLabel,
  onAdminPress,
}: HomeHeaderProps): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const containerStyle = useAnimatedStyle(() => {
    const surface = interpolate(scrollY.value, [0, COLLAPSE], [0, 1], 'clamp');
    return {
      backgroundColor: `rgba(${theme.isDark ? '18,22,21' : '255,255,255'},${surface})`,
      borderBottomColor: `rgba(${theme.isDark ? '255,255,255' : '11,26,23'},${surface * 0.1})`,
    };
  });

  const titleStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(scrollY.value, [0, COLLAPSE], [1, 0.86], 'clamp') },
    ],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, COLLAPSE * 0.6], [1, 0], 'clamp'),
    height: interpolate(scrollY.value, [0, COLLAPSE], [16, 0], 'clamp'),
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        { paddingTop: insets.top + 8, borderBottomWidth: StyleSheet.hairlineWidth },
        containerStyle,
      ]}
    >
      <View style={styles.row}>
        <Animated.View style={titleStyle}>
          <Text variant="heading" weight="bold">
            {title}
          </Text>
          <Animated.View style={subtitleStyle}>
            <Text variant="caption" tone="secondary">
              {subtitle}
            </Text>
          </Animated.View>
        </Animated.View>

        <PressableScale
          onPress={onAdminPress}
          accessibilityRole="button"
          accessibilityLabel="Admin and settings"
          style={[
            styles.adminBtn,
            { backgroundColor: theme.colors.primary + '14', borderRadius: theme.radius.pill },
          ]}
        >
          <Icon name="settings" size={22} color={theme.colors.primary} />
        </PressableScale>
      </View>

      {isStale && staleLabel ? (
        <View
          style={[
            styles.stale,
            { backgroundColor: theme.colors.accent + '22', borderRadius: theme.radius.sm },
          ]}
        >
          <Text variant="caption" weight="medium" tone="accent">
            {staleLabel}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stale: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
});
