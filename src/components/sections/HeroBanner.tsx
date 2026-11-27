import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import type { HeroBannerItem, SectionConfig } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';

import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
import { heroBannerItemSchema, parseItems } from './itemSchemas';
import { SectionBackground } from './SectionBackground';

const HERO_HEIGHT = 230;

export interface HeroBannerProps {
  section: SectionConfig;
  scrollY: SharedValue<number>;
  onCta: () => void;
}

export function HeroBanner({
  section,
  scrollY,
  onCta,
}: HeroBannerProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<HeroBannerItem>(section.items, heroBannerItemSchema);
  const hero = items[0];
  if (!hero) {
    return null;
  }

  // Parallax: the greeting drifts down and fades slightly as the hero scrolls
  // away, giving the band depth without a heavy image layer.
  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [0, HERO_HEIGHT], [0, 60], 'clamp') },
    ],
    opacity: interpolate(scrollY.value, [0, HERO_HEIGHT * 0.9], [1, 0.25], 'clamp'),
  }));

  return (
    <SectionBackground background={section.background} style={{ minHeight: HERO_HEIGHT }}>
      <Animated.View style={[styles.content, parallaxStyle]}>
        <Text variant="footnote" weight="semibold" color={theme.colors.onPrimary}>
          {section.title?.toUpperCase() ?? 'TAPZA CARE'}
        </Text>
        <Text
          variant="display"
          weight="bold"
          color={theme.colors.onPrimary}
          style={styles.greeting}
        >
          {hero.greeting}
        </Text>
        {hero.subtitle ? (
          <Text
            variant="callout"
            color={theme.colors.onPrimary}
            style={styles.subtitle}
          >
            {hero.subtitle}
          </Text>
        ) : null}
        {hero.ctaLabel ? (
          <View style={styles.cta}>
            <Button
              label={hero.ctaLabel}
              variant="secondary"
              icon="calendar-plus"
              fullWidth={false}
              onPress={onCta}
            />
          </View>
        ) : null}
      </Animated.View>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
    gap: 6,
  },
  greeting: { marginTop: 2 },
  subtitle: { opacity: 0.92, maxWidth: 300 },
  cta: { marginTop: 16 },
});
