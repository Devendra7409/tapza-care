import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Image } from 'expo-image';
import React, { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DateStrip } from '@/components/ui/DateStrip';
import { Icon } from '@/components/ui/Icon';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/StateView';
import { SuccessOverlay } from '@/components/ui/SuccessOverlay';
import { Text } from '@/components/ui/Text';
import { useDoctors } from '@/hooks/queries';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatInr } from '@/utils/currency';
import { toDateKey, weekdayShort, dayNumber, monthShort } from '@/utils/date';

import { SlotSheet } from './SlotSheet';

type BookingRoute = RouteProp<RootStackParamList, 'Booking'>;

export function BookingScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<BookingRoute>();
  const { t } = useTranslation();
  const { doctorId, serviceName, serviceFeeInr } = route.params ?? {};

  const doctorsQuery = useDoctors();
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [successVisible, setSuccessVisible] = useState(false);
  const sheetRef = useRef<BottomSheetModal>(null);

  const doctor = doctorsQuery.data?.find((d) => d.id === doctorId);
  const dateKey = toDateKey(selectedDate);
  const dateLabel = `${weekdayShort(selectedDate)}, ${dayNumber(selectedDate)} ${monthShort(
    selectedDate,
  )}`;

  const openSheet = useCallback(() => sheetRef.current?.present(), []);

  const onBooked = useCallback(() => {
    sheetRef.current?.dismiss();
    setSuccessVisible(true);
    setTimeout(() => {
      setSuccessVisible(false);
      navigation.goBack();
    }, 2200);
  }, [navigation]);

  if (doctorsQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ListSkeleton rows={1} />
      </View>
    );
  }

  if (doctorsQuery.isError || !doctor) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ErrorState
          icon="wifi-off"
          title={t('home.error.title')}
          body={t('home.error.body')}
          retryLabel={t('common.retry')}
          onRetry={() => void doctorsQuery.refetch()}
        />
      </View>
    );
  }

  const fee = serviceFeeInr ?? doctor.feeInr;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.docCard}>
          <View style={styles.docRow}>
            <Image
              source={{ uri: doctor.photoUrl }}
              style={[styles.photo, { borderRadius: theme.radius.md }]}
              contentFit="cover"
            />
            <View style={styles.docInfo}>
              {serviceName ? (
                <Text variant="footnote" weight="semibold" tone="accent">
                  {serviceName}
                </Text>
              ) : null}
              <Text variant="title" weight="bold">
                {doctor.name}
              </Text>
              <Text variant="footnote" tone="secondary">
                {doctor.specialty}
              </Text>
              <View style={styles.langRow}>
                {doctor.languages.map((lang) => (
                  <View
                    key={lang}
                    style={[
                      styles.langChip,
                      { backgroundColor: theme.colors.secondary + '1A', borderRadius: theme.radius.sm },
                    ]}
                  >
                    <Text variant="caption" weight="medium" color={theme.colors.secondary}>
                      {lang}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View style={[styles.feeRow, { borderTopColor: theme.colors.divider }]}>
            <Text variant="footnote" tone="secondary">
              {t('bookings.fee')}
            </Text>
            <Text variant="callout" weight="bold" tone="accent">
              {formatInr(fee)}
            </Text>
          </View>
        </Card>

        <View style={styles.section}>
          <Text variant="callout" weight="semibold" style={styles.label}>
            {t('bookings.pickDate')}
          </Text>
        </View>
        <DateStrip selected={selectedDate} onSelect={setSelectedDate} />
      </ScrollView>

      <View
        style={[
          styles.cta,
          {
            paddingBottom: insets.bottom + 12,
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.divider,
          },
        ]}
      >
        <View style={styles.ctaInfo}>
          <Icon name="calendar" size={18} color={theme.colors.textSecondary} />
          <Text variant="footnote" tone="secondary">
            {dateLabel}
          </Text>
        </View>
        <Button label={t('bookings.pickSlot')} icon="calendar-plus" onPress={openSheet} />
      </View>

      <SlotSheet
        sheetRef={sheetRef}
        doctorId={doctor.id}
        date={dateKey}
        dateLabel={dateLabel}
        onBooked={onBooked}
      />

      <SuccessOverlay
        visible={successVisible}
        title={t('bookings.success')}
        body={t('bookings.success.body')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  docCard: { margin: 16 },
  docRow: { flexDirection: 'row', gap: 14 },
  photo: { width: 84, height: 84, backgroundColor: 'rgba(0,0,0,0.05)' },
  docInfo: { flex: 1, gap: 2 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  langChip: { paddingHorizontal: 8, paddingVertical: 3 },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  section: { paddingHorizontal: 16, marginTop: 4 },
  label: { marginBottom: 12 },
  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  ctaInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
