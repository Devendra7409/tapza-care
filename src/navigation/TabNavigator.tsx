/**
 * Bottom tabs, built from `config.tabs`. Labels and icons come from config; the
 * `screen` field selects the component from a registry. Route names mirror the
 * config `screen` ids, so config-driven navigation can target them by name.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import { Icon } from '@/components/ui/Icon';
import { useConfig } from '@/config/ConfigProvider';
import type { ScreenId } from '@/config/types';
import { BookingsListScreen } from '@/screens/booking/BookingsListScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { PrescriptionsScreen } from '@/screens/prescriptions/PrescriptionsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { useTheme } from '@/theme/ThemeProvider';

import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const SCREENS: Record<ScreenId, React.ComponentType> = {
  home: HomeScreen,
  bookings: BookingsListScreen,
  prescriptions: PrescriptionsScreen,
  profile: ProfileScreen,
};

export function TabNavigator(): React.ReactElement {
  const theme = useTheme();
  const { config } = useConfig();

  // De-duplicate by screen so the navigator always has unique route names,
  // even if an admin ships two tabs pointing at the same screen.
  const seen = new Set<ScreenId>();
  const tabs = config.tabs.filter((tab) => {
    if (seen.has(tab.screen)) {
      return false;
    }
    seen.add(tab.screen);
    return true;
  });

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.divider,
        },
        tabBarLabelStyle: { fontSize: theme.fontSize.caption },
      }}
    >
      {tabs.map((tab) => (
        <Tab.Screen
          key={tab.id}
          name={tab.screen}
          component={SCREENS[tab.screen]}
          options={{
            tabBarLabel: tab.label,
            tabBarIcon: ({ color, size }) => (
              <Icon name={tab.icon} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
