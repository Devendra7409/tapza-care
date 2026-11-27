import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient } from '@/api/queryClient';
import { HomeSkeleton } from '@/components/ui/Skeleton';
import { ConfigBootError } from '@/components/ui/ConfigBootError';
import { ConfigProvider } from '@/config/ConfigProvider';
import { RootNavigator } from '@/navigation/RootNavigator';

/**
 * App root. Provider order matters:
 *   gesture root -> safe area -> query -> bottom-sheet modals -> config/theme.
 * ConfigProvider gates the tree on the first `/config` load and installs the
 * theme, so every screen below already has config-derived colours.
 */
export default function App(): React.ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <BottomSheetModalProvider>
            <ConfigProvider
              loadingFallback={<HomeSkeleton />}
              errorFallback={(retry) => <ConfigBootError onRetry={retry} />}
            >
              <StatusBar style="auto" />
              <RootNavigator />
            </ConfigProvider>
          </BottomSheetModalProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
