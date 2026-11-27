import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import type { Prescription } from '@/config/types';
import { usePrescriptions } from '@/hooks/queries';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDateLong } from '@/utils/date';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function PrescriptionsScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();
  const query = usePrescriptions();

  const content = (() => {
    if (query.isLoading) {
      return <ListSkeleton rows={3} />;
    }
    if (query.isError) {
      return (
        <ErrorState
          icon="wifi-off"
          title={t('rx.error')}
          body={t('home.error.body')}
          retryLabel={t('common.retry')}
          onRetry={() => void query.refetch()}
        />
      );
    }
    return (
      <FlatList
        data={query.data ?? []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <EmptyState icon="file-text" title={t('rx.empty')} body={t('rx.empty.body')} />
          </View>
        }
        renderItem={({ item }) => (
          <PrescriptionRow
            prescription={item}
            onPress={() =>
              navigation.navigate('PrescriptionDetail', { prescriptionId: item.id })
            }
          />
        )}
      />
    );
  })();

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <View style={styles.headerBar}>
        <Text variant="heading" weight="bold">
          {t('rx.title')}
        </Text>
      </View>
      {content}
    </View>
  );
}

function PrescriptionRow({
  prescription,
  onPress,
}: {
  prescription: Prescription;
  onPress: () => void;
}): React.ReactElement {
  const theme = useTheme();
  const medCount = prescription.medicines.length;
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`Prescription from ${prescription.doctorName}`}>
      <Card style={styles.row}>
        <View style={[styles.badge, { backgroundColor: theme.colors.primary + '14', borderRadius: theme.radius.md }]}>
          <Icon name="file-text" size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.info}>
          <Text variant="callout" weight="semibold">
            {prescription.doctorName}
          </Text>
          <Text variant="footnote" tone="secondary" numberOfLines={1}>
            {prescription.clinicName}
          </Text>
          <Text variant="caption" tone="secondary">
            {formatDateLong(prescription.issuedAt)} · {medCount}{' '}
            {medCount === 1 ? 'medicine' : 'medicines'}
          </Text>
        </View>
        <Icon name="chevron" size={22} color={theme.colors.textSecondary} />
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerBar: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  empty: { flex: 1, minHeight: 360 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badge: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 2 },
});
