import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedSection } from '@/components/sections/AnimatedSection';
import { SectionRenderer } from '@/components/sections/SectionRenderer';
import { HomeHeader } from '@/components/ui/HomeHeader';
import { useConfig } from '@/config/ConfigProvider';
import type { ScreenId, ServiceCardItem } from '@/config/types';
import { useTranslation } from '@/i18n/useTranslation';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeProvider';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen(): React.ReactElement {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const navigation = useNavigation<Nav>();
  const { config, isStale, refetch } = useConfig();
  const { t } = useTranslation();

  const scrollY = useSharedValue(0);
  const [refreshing, setRefreshing] = useState(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    // Mock refetch resolves quickly; release the spinner shortly after.
    setTimeout(() => setRefreshing(false), 900);
  }, [refetch]);

  const onNavigate = useCallback(
    (screen: ScreenId) => {
      if (screen === 'home') {
        return;
      }
      navigation.navigate('Tabs', { screen });
    },
    [navigation],
  );

  const onBookDoctor = useCallback(
    (doctorId: string) => navigation.navigate('Booking', { doctorId }),
    [navigation],
  );

  const onBookService = useCallback(
    (service: ServiceCardItem) =>
      navigation.navigate('Booking', {
        doctorId: 'doc-1',
        serviceName: service.name,
        serviceFeeInr: service.priceInr,
      }),
    [navigation],
  );

  const headerHeight = 64 + insets.top;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <HomeHeader
        scrollY={scrollY}
        title="Tapza Care"
        subtitle="Jubilee Hills, Hyderabad"
        isStale={isStale}
        staleLabel={t('common.offline')}
        onAdminPress={() => navigation.navigate('Admin')}
      />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={headerHeight}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* Spacer so content starts below the (expanded) header. */}
        <View style={{ height: headerHeight }} />

        {config.sections.map((section) => (
          <AnimatedSection
            key={section.id}
            scrollY={scrollY}
            viewportHeight={height}
          >
            <SectionRenderer
              section={section}
              scrollY={scrollY}
              onNavigate={onNavigate}
              onBookDoctor={onBookDoctor}
              onBookService={onBookService}
            />
          </AnimatedSection>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

export const homeStyles = StyleSheet.create({});
