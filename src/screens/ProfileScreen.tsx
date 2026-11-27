import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useConfig } from '@/config/ConfigProvider';
import { LANGUAGES, type LanguageCode } from '@/i18n/translations';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();
  const { variant } = useConfig();

  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setConfigVariant = useAppStore((s) => s.setConfigVariant);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, gap: 20, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]}>
          <Text variant="heading" weight="bold" color={theme.colors.onPrimary}>
            P
          </Text>
        </View>
        <View>
          <Text variant="title" weight="bold">
            Priya Sharma
          </Text>
          <Text variant="footnote" tone="secondary">
            +91 98xxx xxx21 · Jubilee Hills
          </Text>
        </View>
      </View>

      <View style={styles.block}>
        <Text variant="footnote" weight="semibold" tone="secondary" style={styles.blockLabel}>
          {t('profile.language').toUpperCase()}
        </Text>
        <Segmented<LanguageCode>
          options={LANGUAGES.map((l) => ({ value: l.code, label: l.native }))}
          value={language}
          onChange={setLanguage}
        />
      </View>

      <Card style={styles.rowCard}>
        <View style={styles.rowLeft}>
          <Icon name="sun" size={22} color={theme.colors.accent} />
          <View style={styles.rowText}>
            <Text variant="body" weight="semibold">
              {t('profile.theme')}
            </Text>
            <Text variant="caption" tone="secondary">
              Diwali colours & banner
            </Text>
          </View>
        </View>
        <Switch
          value={variant === 'festival'}
          onValueChange={(on) => setConfigVariant(on ? 'festival' : 'normal')}
          trackColor={{ true: theme.colors.primary, false: theme.colors.divider }}
          thumbColor={theme.colors.surface}
        />
      </Card>

      <PressableScale onPress={() => navigation.navigate('Admin')}>
        <Card style={styles.rowCard}>
          <View style={styles.rowLeft}>
            <Icon name="settings" size={22} color={theme.colors.primary} />
            <View style={styles.rowText}>
              <Text variant="body" weight="semibold">
                {t('profile.admin')}
              </Text>
              <Text variant="caption" tone="secondary">
                {t('profile.admin.body')}
              </Text>
            </View>
          </View>
          <Icon name="chevron" size={22} color={theme.colors.textSecondary} />
        </Card>
      </PressableScale>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  avatar: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  block: { gap: 10 },
  blockLabel: { marginLeft: 4 },
  rowCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  rowText: { flex: 1, gap: 2 },
});
