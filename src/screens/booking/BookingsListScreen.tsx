import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import type { Doctor } from '@/config/types';
import { useDoctors } from '@/hooks/queries';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatInr } from '@/utils/currency';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function BookingsListScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();
  const doctorsQuery = useDoctors();

  if (doctorsQuery.isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
        <Header title={t('bookings.title')} />
        <ListSkeleton rows={4} />
      </View>
    );
  }

  if (doctorsQuery.isError) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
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

  const doctors = doctorsQuery.data ?? [];

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <Header title={t('bookings.title')} />
      <FlatList
        data={doctors}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState icon="stethoscope" title="No doctors available" />
        }
        renderItem={({ item }) => (
          <DoctorRow
            doctor={item}
            onPress={() => navigation.navigate('Booking', { doctorId: item.id })}
          />
        )}
      />
    </View>
  );
}

function Header({ title }: { title: string }): React.ReactElement {
  return (
    <View style={styles.headerBar}>
      <Text variant="heading" weight="bold">
        {title}
      </Text>
    </View>
  );
}

function DoctorRow({
  doctor,
  onPress,
}: {
  doctor: Doctor;
  onPress: () => void;
}): React.ReactElement {
  const theme = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={doctor.name}>
      <Card style={styles.row}>
        <Image
          source={{ uri: doctor.photoUrl }}
          style={[styles.photo, { borderRadius: theme.radius.md }]}
          contentFit="cover"
        />
        <View style={styles.info}>
          <Text variant="callout" weight="semibold">
            {doctor.name}
          </Text>
          <Text variant="footnote" tone="secondary">
            {doctor.specialty}
          </Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {doctor.languages.join(' · ')}
          </Text>
        </View>
        <View style={styles.trailing}>
          <Text variant="footnote" weight="bold" tone="accent">
            {formatInr(doctor.feeInr)}
          </Text>
          <Icon name="chevron" size={22} color={theme.colors.textSecondary} />
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerBar: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  list: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 64, height: 64, backgroundColor: 'rgba(0,0,0,0.05)' },
  info: { flex: 1, gap: 2 },
  trailing: { alignItems: 'flex-end', gap: 4 },
});
