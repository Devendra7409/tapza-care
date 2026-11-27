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
 *   gesture root -> safe area -> query -> config/theme -> bottom-sheet modals.
 *
 * ConfigProvider gates the tree on the first `/config` load and installs the
 * theme. BottomSheetModalProvider must sit INSIDE it: @gorhom/bottom-sheet
 * renders modal content through a portal mounted at the provider's location, so
 * if the provider were above ThemeProvider, a sheet calling `useTheme` would
 * throw "must be used within a ThemeProvider". Keeping it here also leaves the
 * sheet under QueryClientProvider for its data hooks.
 */
export default function App(): React.ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ConfigProvider
            loadingFallback={<HomeSkeleton />}
            errorFallback={(retry) => <ConfigBootError onRetry={retry} />}
          >
            <BottomSheetModalProvider>
              <StatusBar style="auto" />
              <RootNavigator />
            </BottomSheetModalProvider>
          </ConfigProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
