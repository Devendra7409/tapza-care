import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { OfferStripItem, SectionConfig } from '@/config/types';
import { onColorFor, useTheme } from '@/theme/ThemeProvider';

import { Text } from '../ui/Text';
import { offerStripItemSchema, parseItems } from './itemSchemas';
import { parseGradient, SectionBackground } from './SectionBackground';

export interface OfferStripProps {
  section: SectionConfig;
}

export function OfferStrip({ section }: OfferStripProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<OfferStripItem>(section.items, offerStripItemSchema);
  const offer = items[0];
  if (!offer) {
    return null;
  }

  // Thin band: pick a readable text colour from the band's own base colour.
  const baseColor =
    section.background.kind === 'gradient'
      ? parseGradient(section.background.value)[0]
      : section.background.value;
  const textColor =
    section.background.kind === 'image' ? theme.colors.onPrimary : onColorFor(baseColor);

  return (
    <SectionBackground background={section.background} style={styles.band}>
      <View style={styles.content}>
        {offer.emoji ? (
          <Text variant="callout" color={textColor}>
            {offer.emoji}
          </Text>
        ) : null}
        <Text variant="footnote" weight="semibold" color={textColor} style={styles.message}>
          {offer.message}
        </Text>
      </View>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  band: { paddingVertical: 12, paddingHorizontal: 16 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  message: { flex: 1 },
});
