import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { DoctorCardItem, SectionConfig } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatInr } from '@/utils/currency';

import { Icon } from '../ui/Icon';
import { PressableScale } from '../ui/PressableScale';
import { Text } from '../ui/Text';
import { doctorCardItemSchema, parseItems } from './itemSchemas';
import { SectionBackground } from './SectionBackground';
import { SectionTitle } from './SectionTitle';

export interface DoctorCarouselProps {
  section: SectionConfig;
  onSelect: (doctorId: string) => void;
}

export function DoctorCarousel({
  section,
  onSelect,
}: DoctorCarouselProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<DoctorCardItem>(section.items, doctorCardItemSchema);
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
        {items.map((doctor) => (
          <PressableScale
            key={doctor.id}
            accessibilityRole="button"
            accessibilityLabel={`${doctor.name}, ${doctor.specialty}`}
            accessibilityHint="Opens booking for this doctor"
            onPress={() => onSelect(doctor.id)}
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
                borderColor: theme.colors.divider,
              },
            ]}
          >
            <Image
              source={{ uri: doctor.photoUrl }}
              style={[styles.photo, { borderRadius: theme.radius.md }]}
              contentFit="cover"
              transition={200}
            />
            <Text variant="callout" weight="semibold" numberOfLines={1}>
              {doctor.name}
            </Text>
            <Text variant="footnote" tone="secondary" numberOfLines={1}>
              {doctor.specialty}
            </Text>
            <View
              style={[
                styles.slot,
                { backgroundColor: theme.colors.secondary + '1A', borderRadius: theme.radius.sm },
              ]}
            >
              <Icon name="calendar" size={13} color={theme.colors.secondary} />
              <Text variant="caption" weight="medium" color={theme.colors.secondary}>
                {doctor.nextSlotLabel}
              </Text>
            </View>
            <Text variant="footnote" weight="semibold" tone="accent">
              {formatInr(doctor.feeInr)}
            </Text>
          </PressableScale>
        ))}
      </ScrollView>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 12 },
  card: {
    width: 170,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  photo: { width: '100%', height: 120, marginBottom: 6, backgroundColor: 'rgba(0,0,0,0.05)' },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginVertical: 4,
  },
});
