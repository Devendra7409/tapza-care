import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { CategoryChipItem, SectionConfig } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';

import { Icon } from '../ui/Icon';
import { PressableScale } from '../ui/PressableScale';
import { Text } from '../ui/Text';
import { categoryChipItemSchema, parseItems } from './itemSchemas';
import { SectionBackground } from './SectionBackground';
import { SectionTitle } from './SectionTitle';

export interface CategoryChipsProps {
  section: SectionConfig;
}

export function CategoryChips({ section }: CategoryChipsProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<CategoryChipItem>(section.items, categoryChipItemSchema);
  if (items.length === 0) {
    return null;
  }

  return (
    <SectionBackground
      background={section.background}
      style={{ paddingVertical: theme.spacing.xl }}
    >
      <View style={{ paddingHorizontal: theme.spacing.lg }}>
        <SectionTitle title={section.title} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {items.map((chip) => (
          <PressableScale
            key={chip.id}
            accessibilityRole="button"
            accessibilityLabel={chip.label}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.pill,
                borderColor: theme.colors.divider,
              },
            ]}
          >
            <View
              style={[
                styles.chipIcon,
                { backgroundColor: theme.colors.primary + '1A' },
              ]}
            >
              <Icon name={chip.icon} size={20} color={theme.colors.primary} />
            </View>
            <Text variant="footnote" weight="semibold">
              {chip.label}
            </Text>
          </PressableScale>
        ))}
      </ScrollView>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
