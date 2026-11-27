import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { QuickActionItem, ScreenId, SectionConfig } from '@/config/types';
import { useTheme } from '@/theme/ThemeProvider';

import { Icon } from '../ui/Icon';
import { PressableScale } from '../ui/PressableScale';
import { Text } from '../ui/Text';
import { parseItems, quickActionItemSchema } from './itemSchemas';
import { SectionBackground } from './SectionBackground';
import { SectionTitle } from './SectionTitle';

export interface QuickActionsProps {
  section: SectionConfig;
  onNavigate: (screen: ScreenId) => void;
}

export function QuickActions({
  section,
  onNavigate,
}: QuickActionsProps): React.ReactElement | null {
  const theme = useTheme();
  const items = parseItems<QuickActionItem>(section.items, quickActionItemSchema);
  if (items.length === 0) {
    return null;
  }

  return (
    <SectionBackground
      background={section.background}
      style={{ padding: theme.spacing.lg }}
    >
      <SectionTitle title={section.title} />
      <View style={styles.row}>
        {items.map((action) => (
          <PressableScale
            key={action.id}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => onNavigate(action.screen)}
            style={styles.tile}
          >
            <View
              style={[
                styles.tileIcon,
                {
                  backgroundColor: theme.colors.primary + '14',
                  borderRadius: theme.radius.lg,
                },
              ]}
            >
              <Icon name={action.icon} size={26} color={theme.colors.primary} />
            </View>
            <Text variant="footnote" weight="medium" style={styles.tileLabel}>
              {action.label}
            </Text>
          </PressableScale>
        ))}
      </View>
    </SectionBackground>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  tileIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { textAlign: 'center' },
});
