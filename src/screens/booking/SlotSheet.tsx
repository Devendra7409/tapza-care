/**
 * Gesture-driven slot picker (bottom sheet).
 *
 * Owns slot fetching + the optimistic booking mutation, so it renders every
 * state the assignment asks for: loading (skeleton chips), empty (no slots for
 * the day), error (retry), and a 409 "slot taken" message inline. Confirming is
 * optimistic — the slot greys out immediately, then reconciles with the mock.
 */
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { ApiError } from '@/api/client';
import type { Slot } from '@/config/types';
import { useBookSlot, useSlots } from '@/hooks/queries';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/ThemeProvider';
import { formatSlotTime } from '@/utils/date';

export interface SlotSheetProps {
  sheetRef: React.RefObject<BottomSheetModal>;
  doctorId: string | undefined;
  date: string;
  dateLabel: string;
  onBooked: (slot: Slot) => void;
}

export function SlotSheet({
  sheetRef,
  doctorId,
  date,
  dateLabel,
  onBooked,
}: SlotSheetProps): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const slotsQuery = useSlots(doctorId, date);
  const booking = useBookSlot();

  const [selected, setSelected] = useState<Slot | null>(null);
  const [takenMessage, setTakenMessage] = useState<string | null>(null);

  const snapPoints = useMemo(() => ['55%', '85%'], []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.4} />
    ),
    [],
  );

  const handleConfirm = useCallback(() => {
    if (!selected || !doctorId) {
      return;
    }
    setTakenMessage(null);
    booking.mutate(
      { doctorId, slotId: selected.id, date },
      {
        onSuccess: (bookedSlot) => {
          onBooked(selected);
          setSelected(null);
          void bookedSlot;
        },
        onError: (err) => {
          const msg =
            err instanceof ApiError && err.status === 409
              ? t('bookings.failed.body')
              : err.message;
          setTakenMessage(msg);
          setSelected(null);
        },
      },
    );
  }, [booking, date, doctorId, onBooked, selected, t]);

  const slots = slotsQuery.data ?? [];
  const availableCount = slots.filter((s) => s.available).length;

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      index={0}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={{ backgroundColor: theme.colors.textSecondary }}
      backgroundStyle={{ backgroundColor: theme.colors.surface }}
      onDismiss={() => {
        setSelected(null);
        setTakenMessage(null);
      }}
    >
      <BottomSheetView style={[styles.content, { paddingBottom: insets.bottom + 16 }]}>
        <Text variant="title" weight="bold">
          {t('bookings.pickSlot')}
        </Text>
        <Text variant="footnote" tone="secondary" style={styles.subheading}>
          {dateLabel}
        </Text>

        {slotsQuery.isLoading ? (
          <View style={styles.grid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} width="22%" height={44} radius={theme.radius.md} />
            ))}
          </View>
        ) : slotsQuery.isError ? (
          <View style={styles.state}>
            <ErrorState
              icon="wifi-off"
              title={t('bookings.slotsError')}
              retryLabel={t('common.retry')}
              onRetry={() => void slotsQuery.refetch()}
            />
          </View>
        ) : availableCount === 0 ? (
          <View style={styles.state}>
            <EmptyState
              icon="clock"
              title={t('bookings.noSlots')}
              body={t('bookings.noSlots.body')}
            />
          </View>
        ) : (
          <View style={styles.grid}>
            {slots.map((slot) => {
              const isSelected = selected?.id === slot.id;
              return (
                <PressableScale
                  key={slot.id}
                  disabled={!slot.available}
                  haptic={slot.available}
                  onPress={() => setSelected(slot)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected, disabled: !slot.available }}
                  accessibilityLabel={`${formatSlotTime(slot.startsAt)}${
                    slot.available ? '' : ', unavailable'
                  }`}
                  style={[
                    styles.slot,
                    {
                      borderRadius: theme.radius.md,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.divider,
                      backgroundColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.background,
                      opacity: slot.available ? 1 : 0.4,
                    },
                  ]}
                >
                  <Text
                    variant="footnote"
                    weight="semibold"
                    color={isSelected ? theme.colors.onPrimary : theme.colors.textPrimary}
                    style={!slot.available ? styles.struck : undefined}
                  >
                    {formatSlotTime(slot.startsAt)}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        )}

        {takenMessage ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: theme.colors.accent + '22', borderRadius: theme.radius.sm },
            ]}
          >
            <Icon name="alert" size={16} color={theme.colors.accent} />
            <Text variant="footnote" weight="medium" tone="accent" style={styles.errorText}>
              {takenMessage}
            </Text>
          </View>
        ) : null}

        <View style={styles.footer}>
          <Button
            label={
              selected
                ? `${t('bookings.confirm')} · ${formatSlotTime(selected.startsAt)}`
                : t('bookings.pickSlot')
            }
            icon="check"
            disabled={!selected}
            loading={booking.isPending}
            onPress={handleConfirm}
          />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, flex: 1 },
  subheading: { marginTop: 2, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slot: {
    width: '22%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  struck: { textDecorationLine: 'line-through' },
  state: { height: 220 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    marginTop: 16,
  },
  errorText: { flex: 1 },
  footer: { marginTop: 'auto', paddingTop: 16 },
});
