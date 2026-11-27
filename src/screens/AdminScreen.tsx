/**
 * In-app Admin & resilience screen (bonus: admin screen).
 *
 * Switches the active config at runtime (no code change) and exposes the mock's
 * latency / failure knobs so the demo can force a slow network, a failed config
 * fetch, an empty list, or a slot-taken (409) on the spot.
 */
import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  resetMockSettings,
  setMockSettings,
  useMockSettings,
} from '@/api/client';
import type { ConfigVariant } from '@/api/endpoints';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n/useTranslation';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

const LATENCY_PRESETS = [0, 700, 1500, 3000];
const FAIL_PRESETS = [0, 0.25, 0.5, 1];

export function AdminScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const mock = useMockSettings();
  const configVariant = useAppStore((s) => s.configVariant);
  const setConfigVariant = useAppStore((s) => s.setConfigVariant);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32, gap: 18 }}
      showsVerticalScrollIndicator={false}
    >
      <Text variant="heading" weight="bold">
        {t('admin.title')}
      </Text>

      <Section title={t('admin.config')}>
        <Segmented<ConfigVariant>
          options={[
            { value: 'normal', label: t('admin.normal') },
            { value: 'festival', label: t('admin.festival') },
          ]}
          value={configVariant}
          onChange={setConfigVariant}
        />
        <Text variant="caption" tone="secondary" style={styles.hint}>
          Switching re-fetches /config and re-themes the whole app — colours,
          banner, section order and items — with no code change.
        </Text>
      </Section>

      <Section title={t('admin.latency')}>
        <PresetRow
          presets={LATENCY_PRESETS}
          value={mock.latencyMs}
          format={(v) => (v === 0 ? 'Instant' : `${v}ms`)}
          onSelect={(latencyMs) => setMockSettings({ latencyMs })}
        />
      </Section>

      <Section title={t('admin.failRate')}>
        <PresetRow
          presets={FAIL_PRESETS}
          value={mock.failRate}
          format={(v) => `${Math.round(v * 100)}%`}
          onSelect={(failRate) => setMockSettings({ failRate })}
        />
      </Section>

      <Card style={styles.toggleCard}>
        <ToggleRow
          label={t('admin.failConfig')}
          value={mock.failConfig}
          onChange={(failConfig) => setMockSettings({ failConfig })}
        />
        <Divider />
        <ToggleRow
          label={t('admin.emptyRx')}
          value={mock.emptyPrescriptions}
          onChange={(emptyPrescriptions) => setMockSettings({ emptyPrescriptions })}
        />
        <Divider />
        <ToggleRow
          label={t('admin.slotTaken')}
          value={mock.slotTakenRate >= 1}
          onChange={(on) => setMockSettings({ slotTakenRate: on ? 1 : 0 })}
        />
      </Card>

      <Button
        label={t('admin.reset')}
        variant="secondary"
        icon="close"
        onPress={resetMockSettings}
      />
    </ScrollView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <View style={styles.section}>
      <Text variant="footnote" weight="semibold" tone="secondary" style={styles.sectionLabel}>
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

function PresetRow({
  presets,
  value,
  format,
  onSelect,
}: {
  presets: number[];
  value: number;
  format: (v: number) => string;
  onSelect: (v: number) => void;
}): React.ReactElement {
  const theme = useTheme();
  return (
    <View style={styles.presetRow}>
      {presets.map((preset) => {
        const active = Math.abs(preset - value) < 0.001;
        return (
          <PressableScale
            key={preset}
            onPress={() => onSelect(preset)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              styles.preset,
              {
                borderRadius: theme.radius.md,
                borderColor: active ? theme.colors.primary : theme.colors.divider,
                backgroundColor: active ? theme.colors.primary : theme.colors.surface,
              },
            ]}
          >
            <Text
              variant="footnote"
              weight="semibold"
              color={active ? theme.colors.onPrimary : theme.colors.textPrimary}
            >
              {format(preset)}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}): React.ReactElement {
  const theme = useTheme();
  return (
    <View style={styles.toggleRow}>
      <Text variant="body" weight="medium" style={styles.toggleLabel}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.colors.primary, false: theme.colors.divider }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
}

function Divider(): React.ReactElement {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.divider }} />;
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  sectionLabel: { marginLeft: 4 },
  hint: { marginTop: 2, marginLeft: 4 },
  presetRow: { flexDirection: 'row', gap: 8 },
  preset: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 44,
  },
  toggleCard: { gap: 0, paddingVertical: 4 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 12,
  },
  toggleLabel: { flex: 1 },
});
