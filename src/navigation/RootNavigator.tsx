/**
 * Root stack: the tabs plus the pushed detail screens (booking flow,
 * prescription detail, admin). Deep links are declared here (bonus: deep links)
 * so tapzacare://doctor/<id> and tapzacare://prescription/<id> open the right
 * screen.
 */
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type LinkingOptions,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import React from 'react';

import { AdminScreen } from '@/screens/AdminScreen';
import { BookingScreen } from '@/screens/booking/BookingScreen';
import { PrescriptionDetailScreen } from '@/screens/prescriptions/PrescriptionDetailScreen';
import { useTheme } from '@/theme/ThemeProvider';

import { TabNavigator } from './TabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'tapzacare://'],
  config: {
    screens: {
      Tabs: {
        screens: {
          home: 'home',
          bookings: 'bookings',
          prescriptions: 'prescriptions',
          profile: 'profile',
        },
      },
      Booking: 'doctor/:doctorId',
      PrescriptionDetail: 'prescription/:prescriptionId',
      Admin: 'admin',
    },
  },
};

export function RootNavigator(): React.ReactElement {
  const theme = useTheme();

  // Navigation chrome also follows the config palette.
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  const navTheme: NavTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.divider,
    },
  };

  return (
    <NavigationContainer linking={linking} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.primary,
          headerTitleStyle: { color: theme.colors.textPrimary },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
        <Stack.Screen
          name="Booking"
          component={BookingScreen}
          options={{ title: 'Book appointment', presentation: 'card' }}
        />
        <Stack.Screen
          name="PrescriptionDetail"
          component={PrescriptionDetailScreen}
          options={{ title: 'Prescription' }}
        />
        <Stack.Screen name="Admin" component={AdminScreen} options={{ title: 'Admin' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
