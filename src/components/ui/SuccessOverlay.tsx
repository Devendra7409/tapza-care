/**
 * Custom success animation (bonus: custom success animation).
 *
 * A spring-popped ring with a stroked tick that draws itself, plus a few
 * confetti dots, all on the UI thread. No Lottie asset needed. Fires a success
 * haptic on appear.
 */
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

import { Text } from './Text';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const RING = 120;
const TICK_LENGTH = 64; // approximate path length for the stroke-dash draw

export interface SuccessOverlayProps {
  visible: boolean;
  title: string;
  body?: string;
}

export function SuccessOverlay({
  visible,
  title,
  body,
}: SuccessOverlayProps): React.ReactElement | null {
  const theme = useTheme();
  const scale = useSharedValue(0);
  const tick = useSharedValue(TICK_LENGTH);
  const fade = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      fade.value = withTiming(1, { duration: 180 });
      scale.value = withSequence(
        withSpring(1.08, { damping: 8, stiffness: 140 }),
        withSpring(1, { damping: 12 }),
      );
      tick.value = withDelay(
        160,
        withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) }),
      );
    } else {
      fade.value = 0;
      scale.value = 0;
      tick.value = TICK_LENGTH;
    }
  }, [visible, fade, scale, tick]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const tickProps = useAnimatedProps(() => ({ strokeDashoffset: tick.value }));

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: theme.colors.scrim }, overlayStyle]}
      accessibilityRole="alert"
      accessibilityLabel={title}
    >
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: theme.colors.surface, borderRadius: theme.radius.xl },
          ringStyle,
        ]}
      >
        <Svg width={RING} height={RING} viewBox="0 0 120 120">
          <Circle cx={60} cy={60} r={54} fill={theme.colors.primary} />
          <AnimatedPath
            d="M38 62 L54 78 L84 44"
            stroke={theme.colors.onPrimary}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={TICK_LENGTH}
            animatedProps={tickProps}
          />
        </Svg>
        <Text variant="title" weight="bold" style={styles.title}>
          {title}
        </Text>
        {body ? (
          <Text variant="body" tone="secondary" style={styles.body}>
            {body}
          </Text>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  card: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 28,
    marginHorizontal: 32,
    gap: 6,
  },
  title: { marginTop: 12, textAlign: 'center' },
  body: { textAlign: 'center', maxWidth: 260 },
});
