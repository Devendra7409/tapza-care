/**
 * Reveals a section as it enters the viewport: it fades and rises into place the
 * first time its top crosses the fold, then stays put. Driven entirely on the UI
 * thread from the shared scroll offset, so the list never stutters.
 */
import React from 'react';
import { type LayoutChangeEvent } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

export interface AnimatedSectionProps {
  scrollY: SharedValue<number>;
  viewportHeight: number;
  children: React.ReactNode;
}

const REVEAL_DISTANCE = 140; // px of scroll over which a section fades in
const REVEAL_MARGIN = 90; // how far above the fold the reveal begins

export function AnimatedSection({
  scrollY,
  viewportHeight,
  children,
}: AnimatedSectionProps): React.ReactElement {
  const top = useSharedValue(0);
  const measured = useSharedValue(false);

  const onLayout = (e: LayoutChangeEvent): void => {
    top.value = e.nativeEvent.layout.y;
    measured.value = true;
  };

  const animatedStyle = useAnimatedStyle(() => {
    if (!measured.value) {
      return { opacity: 0 };
    }
    const appearStart = top.value - viewportHeight + REVEAL_MARGIN;
    const appearEnd = appearStart + REVEAL_DISTANCE;
    const progress = interpolate(
      scrollY.value,
      [appearStart, appearEnd],
      [0, 1],
      'clamp',
    );
    return {
      opacity: progress,
      transform: [{ translateY: (1 - progress) * 24 }],
    };
  });

  return (
    <Animated.View onLayout={onLayout} style={animatedStyle}>
      {children}
    </Animated.View>
  );
}
