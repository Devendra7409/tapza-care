/**
 * Shimmer skeletons.
 *
 * `Skeleton` is a single pulsing block; the composed skeletons below match the
 * SHAPE of the real content (hero band, chips row, service grid, list rows) so
 * loading doesn't reflow when data arrives.
 */
import React, { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/ThemeProvider';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius,
  style,
}: SkeletonProps): React.ReactElement {
  const theme = useTheme();
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.9, { duration: 800 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius ?? theme.radius.sm,
          backgroundColor: theme.isDark
            ? 'rgba(255,255,255,0.12)'
            : 'rgba(11,26,23,0.08)',
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function HomeSkeleton(): React.ReactElement {
  const theme = useTheme();
  return (
    <View
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      accessibilityLabel="Loading home"
    >
      <View style={{ padding: theme.spacing.lg, gap: theme.spacing.xl }}>
        <Skeleton height={160} radius={theme.radius.lg} />
        <View style={styles.row}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width={80} height={36} radius={theme.radius.pill} />
          ))}
        </View>
        <View style={styles.row}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width={72} height={72} radius={theme.radius.md} />
          ))}
        </View>
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width="47%" height={150} radius={theme.radius.lg} />
          ))}
        </View>
      </View>
    </View>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }): React.ReactElement {
  const theme = useTheme();
  return (
    <View style={{ padding: theme.spacing.lg, gap: theme.spacing.md }}>
      {Array.from({ length: rows }).map((_, i) => (
        <View
          key={i}
          style={{
            gap: theme.spacing.sm,
            padding: theme.spacing.lg,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.surface,
          }}
        >
          <Skeleton width="60%" height={18} />
          <Skeleton width="40%" height={14} />
          <Skeleton width="80%" height={14} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
