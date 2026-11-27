/** Horizontal date picker strip for the booking flow. */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { dayNumber, isSameDay, monthShort, nextDays, weekdayShort } from '@/utils/date';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export interface DateStripProps {
  selected: Date;
  onSelect: (date: Date) => void;
  days?: number;
}

export function DateStrip({ selected, onSelect, days = 14 }: DateStripProps): React.ReactElement {
  const theme = useTheme();
  const dates = nextDays(days);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {dates.map((date) => {
        const active = isSameDay(date, selected);
        return (
          <PressableScale
            key={date.toISOString()}
            onPress={() => onSelect(date)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${weekdayShort(date)} ${dayNumber(date)} ${monthShort(date)}`}
            style={[
              styles.cell,
              {
                borderRadius: theme.radius.md,
                backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                borderColor: active ? theme.colors.primary : theme.colors.divider,
              },
            ]}
          >
            <Text
              variant="caption"
              weight="medium"
              color={active ? theme.colors.onPrimary : theme.colors.textSecondary}
            >
              {weekdayShort(date)}
            </Text>
            <Text
              variant="callout"
              weight="bold"
              color={active ? theme.colors.onPrimary : theme.colors.textPrimary}
            >
              {dayNumber(date)}
            </Text>
            <Text
              variant="caption"
              color={active ? theme.colors.onPrimary : theme.colors.textSecondary}
            >
              {monthShort(date)}
            </Text>
          </PressableScale>
        );
      })}
      <View style={{ width: theme.spacing.lg }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 10 },
  cell: {
    width: 60,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
