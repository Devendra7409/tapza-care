import { useRoute, type RouteProp } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import type { DoseTiming, Medicine, Prescription } from '@/config/types';
import { usePrescriptions } from '@/hooks/queries';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { schedulePrescriptionReminders } from '@/notifications/reminders';
import { doseKey, useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDateLong } from '@/utils/date';

type DetailRoute = RouteProp<RootStackParamList, 'PrescriptionDetail'>;

const TIMINGS: DoseTiming[] = ['morning', 'afternoon', 'night'];
const TIMING_ICON: Record<DoseTiming, string> = {
  morning: 'sun',
  afternoon: 'sun',
  night: 'moon',
};

export function PrescriptionDetailScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<DetailRoute>();
  const { t } = useTranslation();
  const query = usePrescriptions();

  const prescription = query.data?.find((p) => p.id === route.params.prescriptionId);

  if (query.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ListSkeleton rows={3} />
      </View>
    );
  }

  if (query.isError || !prescription) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ErrorState
          icon="wifi-off"
          title={t('rx.error')}
          retryLabel={t('common.retry')}
          onRetry={() => void query.refetch()}
        />
      </View>
    );
  }

  return (
    <PrescriptionDetail prescription={prescription} bottomInset={insets.bottom} />
  );
}

function PrescriptionDetail({
  prescription,
  bottomInset,
}: {
  prescription: Prescription;
  bottomInset: number;
}): React.ReactElement {
  const theme = useTheme();
  const { t } = useTranslation();
  const takenDoses = useAppStore((s) => s.takenDoses);
  const toggleDose = useAppStore((s) => s.toggleDose);
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);

  const timingLabel: Record<DoseTiming, string> = {
    morning: t('rx.morning'),
    afternoon: t('rx.afternoon'),
    night: t('rx.night'),
  };

  const byTiming = useMemo(() => {
    const map: Record<DoseTiming, Medicine[]> = {
      morning: [],
      afternoon: [],
      night: [],
    };
    for (const med of prescription.medicines) {
      for (const timing of med.timing) {
        map[timing].push(med);
      }
    }
    return map;
  }, [prescription]);

  const { total, done } = useMemo(() => {
    let tot = 0;
    let d = 0;
    for (const timing of TIMINGS) {
      for (const med of byTiming[timing]) {
        tot += 1;
        if (takenDoses[doseKey(prescription.id, med.id, timing)]) {
          d += 1;
        }
      }
    }
    return { total: tot, done: d };
  }, [byTiming, prescription.id, takenDoses]);

  const onRemind = async (): Promise<void> => {
    const count = await schedulePrescriptionReminders(prescription);
    setReminderMsg(
      count > 0 ? t('rx.reminderSet') : 'Enable notifications to get reminders',
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: bottomInset + 32, gap: 16 }}
      showsVerticalScrollIndicator={false}
    >
      <Card>
        <Text variant="title" weight="bold">
          {prescription.doctorName}
        </Text>
        <Text variant="footnote" tone="secondary">
          {prescription.clinicName}
        </Text>
        <Text variant="caption" tone="secondary" style={styles.date}>
          {formatDateLong(prescription.issuedAt)}
        </Text>

        <View style={[styles.progressRow, { borderTopColor: theme.colors.divider }]}>
          <Text variant="footnote" weight="semibold">
            {t('rx.schedule')}
          </Text>
          <Text variant="footnote" tone="secondary">
            {done}/{total} {t('rx.taken').toLowerCase()}
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: theme.colors.divider }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: theme.colors.primary,
                width: total > 0 ? `${(done / total) * 100}%` : '0%',
              },
            ]}
          />
        </View>
      </Card>

      {TIMINGS.map((timing) => {
        const meds = byTiming[timing];
        if (meds.length === 0) {
          return null;
        }
        return (
          <View key={timing} style={styles.group}>
            <View style={styles.groupHeader}>
              <View
                style={[
                  styles.groupIcon,
                  { backgroundColor: theme.colors.accent + '1F', borderRadius: theme.radius.pill },
                ]}
              >
                <Icon name={TIMING_ICON[timing]} size={18} color={theme.colors.accent} />
              </View>
              <Text variant="callout" weight="semibold">
                {timingLabel[timing]}
              </Text>
            </View>
            <Card padded={false} style={styles.doseCard}>
              {meds.map((med, idx) => {
                const key = doseKey(prescription.id, med.id, timing);
                const taken = Boolean(takenDoses[key]);
                return (
                  <PressableScale
                    key={med.id}
                    onPress={() => toggleDose(key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: taken }}
                    accessibilityLabel={`${med.name}, ${med.dose}`}
                    accessibilityHint={taken ? t('rx.taken') : t('rx.markTaken')}
                    style={[
                      styles.dose,
                      idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.divider },
                    ]}
                  >
                    <View
                      style={[
                        styles.check,
                        {
                          borderColor: taken ? theme.colors.primary : theme.colors.divider,
                          backgroundColor: taken ? theme.colors.primary : 'transparent',
                          borderRadius: theme.radius.sm,
                        },
                      ]}
                    >
                      {taken ? (
                        <Icon name="check" size={16} color={theme.colors.onPrimary} />
                      ) : null}
                    </View>
                    <View style={styles.doseInfo}>
                      <Text
                        variant="body"
                        weight="semibold"
                        style={taken ? { textDecorationLine: 'line-through' } : undefined}
                      >
                        {med.name}
                      </Text>
                      <Text variant="footnote" tone="secondary">
                        {med.dose} · {med.days} {t('rx.days')}
                      </Text>
                    </View>
                    <Text variant="caption" weight="medium" tone={taken ? 'accent' : 'secondary'}>
                      {taken ? t('rx.taken') : t('rx.markTaken')}
                    </Text>
                  </PressableScale>
                );
              })}
            </Card>
          </View>
        );
      })}

      <Button label={t('rx.remind')} icon="bell" variant="secondary" onPress={() => void onRemind()} />
      {reminderMsg ? (
        <Text variant="footnote" tone="accent" style={styles.reminderMsg}>
          {reminderMsg}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  date: { marginTop: 4 },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  group: { gap: 10 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  groupIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  doseCard: { overflow: 'hidden' },
  dose: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  check: {
    width: 26,
    height: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doseInfo: { flex: 1, gap: 2 },
  reminderMsg: { textAlign: 'center' },
});
