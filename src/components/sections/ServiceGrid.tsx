import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { SectionConfig, ServiceCardItem } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatInr } from '@/utils/currency';

import { Icon } from '../ui/Icon';
import { PressableScale } from '../ui/PressableScale';
import { Text } from '../ui/Text';
import { parseItems, serviceCardItemSchema } from './itemSchemas';
import { SectionBackground } from './SectionBackground';
import { SectionTitle } from './SectionTitle';

export interface ServiceGridProps {
  section: SectionConfig;
  onSelect: (service: ServiceCardItem) => void;
}

export function ServiceGrid({
  section,
  onSelect,
}: ServiceGridProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<ServiceCardItem>(section.items, serviceCardItemSchema);
  if (items.length === 0) {
    return null;
  }

  return (
    <SectionBackground
      background={section.background}
      style={{ padding: theme.spacing.lg }}
    >
      <SectionTitle title={section.title} />
      <View style={styles.grid}>
        {items.map((service) => (
          <PressableScale
            key={service.id}
            accessibilityRole="button"
            accessibilityLabel={`${service.name}, ${formatInr(service.priceInr)}`}
            onPress={() => onSelect(service)}
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
                borderColor: theme.colors.divider,
              },
            ]}
          >
            <View>
              <Image
                source={{ uri: service.imageUrl }}
                style={[styles.image, { borderRadius: theme.radius.md }]}
                contentFit="cover"
                transition={200}
              />
              {service.badge ? (
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: theme.colors.accent,
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                >
                  <Text variant="caption" weight="bold" color={theme.colors.onPrimary}>
                    {service.badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text variant="callout" weight="semibold" numberOfLines={1} style={styles.name}>
              {service.name}
            </Text>
            <View style={styles.footer}>
              <Text variant="body" weight="bold" tone="accent">
                {formatInr(service.priceInr)}
              </Text>
              <View
                style={[
                  styles.add,
                  { borderColor: theme.colors.primary, borderRadius: theme.radius.sm },
                ]}
              >
                <Icon name="calendar-plus" size={14} color={theme.colors.primary} />
                <Text variant="caption" weight="semibold" color={theme.colors.primary}>
                  Book
                </Text>
              </View>
            </View>
          </PressableScale>
        ))}
      </View>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  card: {
    width: '48%',
    padding: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  image: { width: '100%', height: 104, backgroundColor: 'rgba(0,0,0,0.05)' },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  name: { marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
